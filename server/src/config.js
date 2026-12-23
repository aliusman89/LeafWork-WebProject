// config.js: all secrets and settings come from environment variables (never hard-coded).
import 'dotenv/config';
import dns from 'node:dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);
function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable: ${name}. Copy .env.example to .env.`);
  return value;
}

export const config = {
  port: Number(process.env.PORT) || 5000,
  mongoUri: required('MONGODB_URI'),
  jwtSecret: required('JWT_SECRET'),
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  organizerCode: process.env.ORGANIZER_INVITE_CODE || '',
};
if (config.jwtSecret.length < 16) throw new Error('JWT_SECRET must be at least 16 characters.');
