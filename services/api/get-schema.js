// Get Actual Schema from Supabase Database
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import pg from 'pg';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '.env') });

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function getActualSchema() {
  try {
    console.log('Connecting to database...\n');

    // Get all tables
    const tablesResult = await pool.query(`
      SELECT table_name
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      AND table_type = 'BASE TABLE'
      ORDER BY table_name
    `);

    console.log('=== TABLES FOUND ===');
    console.log(tablesResult.rows.map(r => r.table_name).join(', '));
    console.log('\n');

    let schemaSQL = '-- Actual Supabase Schema (Auto-generated)\n';
    schemaSQL += '-- Generated: ' + new Date().toISOString() + '\n\n';

    // Get custom types first
    const typesResult = await pool.query(`
      SELECT DISTINCT t.typname AS enum_name
      FROM pg_type t 
      JOIN pg_enum e ON t.oid = e.enumtypid  
      JOIN pg_catalog.pg_namespace n ON n.oid = t.typnamespace
      WHERE n.nspname = 'public'
      ORDER BY t.typname
    `);

    for (const typeRow of typesResult.rows) {
      const enumValues = await pool.query(`
        SELECT e.enumlabel AS enum_value
        FROM pg_type t 
        JOIN pg_enum e ON t.oid = e.enumtypid  
        WHERE t.typname = $1
        ORDER BY e.enumsortorder
      `, [typeRow.enum_name]);

      const values = enumValues.rows.map(r => `'${r.enum_value}'`).join(',');
      schemaSQL += `CREATE TYPE ${typeRow.enum_name} AS ENUM (${values});\n\n`;
    }

    // Get detailed info for each table
    for (const tableRow of tablesResult.rows) {
      const tableName = tableRow.table_name;
      
      console.log(`\n=== TABLE: ${tableName} ===`);
      
      const columnsResult = await pool.query(`
        SELECT 
          column_name,
          data_type,
          character_maximum_length,
          column_default,
          is_nullable,
          udt_name
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = $1
        ORDER BY ordinal_position
      `, [tableName]);

      console.log('Columns:');
      columnsResult.rows.forEach(col => {
        console.log(`  - ${col.column_name}: ${col.data_type}${col.is_nullable === 'NO' ? ' NOT NULL' : ''}`);
      });

      // Build CREATE TABLE statement
      schemaSQL += `CREATE TABLE ${tableName} (\n`;
      
      const columnDefs = columnsResult.rows.map(col => {
        let def = `  ${col.column_name} `;
        
        // Handle data type
        if (col.data_type === 'uuid') {
          def += 'uuid';
        } else if (col.data_type === 'USER-DEFINED') {
          def += col.udt_name;
        } else if (col.data_type === 'character varying') {
          def += col.character_maximum_length ? `varchar(${col.character_maximum_length})` : 'text';
        } else if (col.data_type === 'timestamp with time zone') {
          def += 'timestamptz';
        } else if (col.data_type === 'ARRAY') {
          def += col.udt_name.replace('_', '') + '[]';
        } else {
          def += col.data_type;
        }
        
        // Handle NOT NULL
        if (col.is_nullable === 'NO') {
          def += ' NOT NULL';
        }
        
        // Handle DEFAULT
        if (col.column_default) {
          if (col.column_default.includes('uuid_generate')) {
            def += ' DEFAULT gen_random_uuid()';
          } else if (col.column_default.includes('now()')) {
            def += ' DEFAULT now()';
          } else if (!col.column_default.includes('nextval')) {
            def += ` DEFAULT ${col.column_default}`;
          }
        }
        
        return def;
      });

      // Get primary key
      const pkResult = await pool.query(`
        SELECT kcu.column_name
        FROM information_schema.table_constraints tc
        JOIN information_schema.key_column_usage kcu
          ON tc.constraint_name = kcu.constraint_name
        WHERE tc.table_schema = 'public'
          AND tc.table_name = $1
          AND tc.constraint_type = 'PRIMARY KEY'
      `, [tableName]);

      if (pkResult.rows.length > 0) {
        const pkColumns = pkResult.rows.map(r => r.column_name).join(', ');
        columnDefs.push(`  PRIMARY KEY (${pkColumns})`);
      }

      // Get foreign keys
      const fkResult = await pool.query(`
        SELECT
          kcu.column_name,
          ccu.table_name AS foreign_table_name,
          ccu.column_name AS foreign_column_name,
          rc.delete_rule
        FROM information_schema.table_constraints AS tc
        JOIN information_schema.key_column_usage AS kcu
          ON tc.constraint_name = kcu.constraint_name
        JOIN information_schema.constraint_column_usage AS ccu
          ON ccu.constraint_name = tc.constraint_name
        JOIN information_schema.referential_constraints AS rc
          ON tc.constraint_name = rc.constraint_name
        WHERE tc.constraint_type = 'FOREIGN KEY'
          AND tc.table_schema = 'public'
          AND tc.table_name = $1
      `, [tableName]);

      fkResult.rows.forEach(fk => {
        let fkDef = `  FOREIGN KEY (${fk.column_name}) REFERENCES ${fk.foreign_table_name}(${fk.foreign_column_name})`;
        if (fk.delete_rule === 'CASCADE') {
          fkDef += ' ON DELETE CASCADE';
        }
        columnDefs.push(fkDef);
      });

      schemaSQL += columnDefs.join(',\n');
      schemaSQL += '\n);\n\n';
    }

    // Save to file
    const outputPath = join(__dirname, '..', '..', 'infra', 'supabase', 'actual-schema.sql');
    fs.writeFileSync(outputPath, schemaSQL);
    
    console.log('\n\n=== SCHEMA EXPORTED ===');
    console.log(`Saved to: ${outputPath}`);
    console.log('\nYou can now:');
    console.log('1. Review actual-schema.sql');
    console.log('2. Run drop-all-tables.sql in Supabase');
    console.log('3. Run schema.sql (the correct one) in Supabase');
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await pool.end();
  }
}

getActualSchema();
