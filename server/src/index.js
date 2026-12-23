import mongoose from 'mongoose';
import app from './app.js';
import { config } from './config.js';

await mongoose.connect(config.mongoUri);
console.log('MongoDB connected');
export const server = app.listen(config.port, process.env.LEAFWORK_DEMO === '1' ? '127.0.0.1' : undefined, () => console.log(`API running on http://localhost:${config.port}`));
