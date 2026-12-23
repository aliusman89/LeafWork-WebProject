import dns from 'node:dns';
import mongoose from 'mongoose';
import app from './app.js';
import { config } from './config.js';

const options = { serverSelectionTimeoutMS: 12000 };
if (config.mongoUri.startsWith('mongodb+srv://') && new URL(config.mongoUri).hostname.endsWith('.mongodb.net')) {
  // Use the assignment's DNS servers for Atlas discovery and individual hosts.
  dns.setServers(['8.8.8.8', '1.1.1.1']);
  options.lookup = (host, opts, callback) => {
    dns.resolve4(host, (err, ips) => {
      if (err) return callback(err);
      if (opts.all) return callback(null, ips.map(address => ({ address, family: 4 })));
      callback(null, ips[0], 4);
    });
  };
}

console.log('Connecting to MongoDB...');
try {
  await mongoose.connect(config.mongoUri, options);
} catch (error) {
  const node = error.reason?.servers?.values().next().value;
  const code = node?.error?.cause?.code || error.code || error.name;
  console.error('MongoDB connection failed (%s).', code);
  if (code === 18 || code === 8000) console.error('Check your database username and password in server/.env.');
  else if (config.mongoUri.startsWith('mongodb+srv://')) {
    console.error('Check your Atlas IP access list, cluster status and network connection.');
  }
  await mongoose.disconnect();
  process.exit(1);
}
console.log('MongoDB connected');
export const server = app.listen(config.port, process.env.LEAFWORK_DEMO === '1' ? '127.0.0.1' : undefined, () => console.log(`API running on http://localhost:${config.port}`));
