import { MongoMemoryServer } from 'mongodb-memory-server-core';
import { randomBytes } from 'node:crypto';

export async function localDatabase() {
  process.env.TEMP = process.env.TMP = process.env.TMPDIR = process.cwd();
  const db = await MongoMemoryServer.create({ binary: { version: '7.0.24' } });
  process.env.MONGODB_URI = db.getUri('leafwork_demo');
  process.env.JWT_SECRET = randomBytes(32).toString('hex');
  process.env.ORGANIZER_INVITE_CODE = randomBytes(16).toString('hex');
  return db;
}
