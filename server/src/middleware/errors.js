import mongoose from 'mongoose';

export const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export const checkId = (req, res, next, id) =>
  mongoose.isValidObjectId(id) ? next() : res.status(400).json({ error: 'Invalid id.' });

export const notFound = (req, res) => res.status(404).json({ error: 'Route not found.' });

export function errorHandler(err, req, res, next) {   // eslint-disable-line no-unused-vars
  if (err.name === 'ValidationError') return res.status(422).json({ error: err.message });
  if (err.code === 11000) return res.status(409).json({ error: 'That record already exists.' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON body.' });
  console.error(err);                                  // details stay in the server log
  res.status(500).json({ error: 'Something went wrong on the server.' });
}
