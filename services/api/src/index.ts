import dotenv from 'dotenv';
import { join } from 'path';

// Load .env from the project root (services/api/.env)
dotenv.config({ path: join(process.cwd(), '.env') });
console.log('Loaded .env from:', join(process.cwd(), '.env'));

import app from './server';

const port = process.env.PORT ? Number(process.env.PORT) : 4000;
app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
