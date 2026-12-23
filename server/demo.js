import { localDatabase } from './localDatabase.js';
process.env.LEAFWORK_DEMO = '1';
process.env.PORT = '5000';
process.env.CLIENT_ORIGIN = 'http://localhost:5173';
process.env.SEED_PASSWORD = 'Demo1234!';
const db = await localDatabase();
try {
  await import('./src/seed.js');
  await import('./src/index.js');
} catch (error) {
  await db.stop();
  throw error;
}
