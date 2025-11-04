// Quick DB Verification
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import pg from 'pg';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '.env') });

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function verify() {
  try {
    console.log('🔍 Checking database connection...\n');
    
    // Test connection
    const testResult = await pool.query('SELECT NOW()');
    console.log('✅ Database connected successfully');
    console.log(`   Server time: ${testResult.rows[0].now}\n`);

    // Check tables
    const tablesResult = await pool.query(`
      SELECT table_name
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      AND table_type = 'BASE TABLE'
      ORDER BY table_name
    `);

    console.log(`📊 Tables found: ${tablesResult.rows.length}\n`);
    
    if (tablesResult.rows.length === 0) {
      console.log('❌ NO TABLES FOUND!');
      console.log('\n⚠️  You need to run the schema in Supabase:');
      console.log('   1. Go to: https://supabase.com/dashboard/project/fdntjjupwlizcuoilsxh/sql');
      console.log('   2. Copy contents of: infra/supabase/schema.sql');
      console.log('   3. Paste and click RUN\n');
    } else {
      console.log('Tables:');
      tablesResult.rows.forEach((row, i) => {
        console.log(`   ${i + 1}. ${row.table_name}`);
      });
      
      // Expected tables
      const expected = [
        'admins', 'bookings', 'chats', 'cities', 'discounts',
        'providers', 'ratings', 'reward_transactions', 'services',
        'training', 'user_addresses', 'users', 'wallet_transactions'
      ];
      
      const found = tablesResult.rows.map(r => r.table_name);
      const missing = expected.filter(t => !found.includes(t));
      
      console.log(`\n✅ Found: ${found.length} tables`);
      
      if (missing.length > 0) {
        console.log(`❌ Missing: ${missing.length} tables`);
        console.log('   Missing tables:', missing.join(', '));
      } else {
        console.log('🎉 All expected tables are present!');
      }
    }

    // Check types
    const typesResult = await pool.query(`
      SELECT DISTINCT t.typname AS enum_name
      FROM pg_type t 
      JOIN pg_enum e ON t.oid = e.enumtypid  
      JOIN pg_catalog.pg_namespace n ON n.oid = t.typnamespace
      WHERE n.nspname = 'public'
      ORDER BY t.typname
    `);

    console.log(`\n📝 Custom types found: ${typesResult.rows.length}`);
    if (typesResult.rows.length > 0) {
      typesResult.rows.forEach(row => {
        console.log(`   - ${row.enum_name}`);
      });
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await pool.end();
  }
}

verify();
