import mongoose from 'mongoose';
import app from './app.js';
import { config } from './config.js';

// Concurrent requests in a cold instance share a single connection attempt.
let connecting;
async function connect() {
  if (mongoose.connection.readyState === 1) return;
  if (!connecting) {
    connecting = mongoose.connect(config.mongoUri, {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 10000,
      autoCreate: false,
      autoIndex: false,
    }).finally(() => { connecting = undefined; });
  }
  await connecting;
}

app.set('trust proxy', 1);

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  try {
    await connect();
    if (req.url.split('?')[0] === '/api/health') {
      await mongoose.connection.db.command({ ping: 1 });
    }
  } catch (err) {
    console.error('Database unavailable', err.name, err.code);
    res.writeHead(503, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'Database unavailable. Please retry shortly.' }));
  }
  return app(req, res);
}
