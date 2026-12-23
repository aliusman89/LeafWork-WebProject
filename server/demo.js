import { localDatabase } from './localDatabase.js';
const db = await localDatabase();
try {
  await import('./src/seed.js');
  await import('./src/index.js');
} catch (error) {
  await db.stop();
  throw error;
}
