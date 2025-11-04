import pg from 'pg';

const { Pool } = pg;

let pool: pg.Pool | null = null;

function getPool() {
  if (!pool) {
    console.log('Initializing database pool...');
    console.log('DATABASE_URL:', process.env.DATABASE_URL ? `Set (${process.env.DATABASE_URL.substring(0, 30)}...)` : 'NOT SET');
    
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: {
        rejectUnauthorized: false
      },
    });

    // Test connection
    pool.on('connect', () => {
      console.log('Database connected successfully');
    });

    pool.on('error', (err) => {
      console.error('Unexpected database error:', err);
    });
  }
  return pool;
}

export async function query(text: string, params?: any[]) {
  const start = Date.now();
  const res = await getPool().query(text, params);
  const duration = Date.now() - start;
  console.log('Executed query', { text: text.substring(0, 50), duration, rows: res.rowCount });
  return res;
}

export { getPool as pool };
