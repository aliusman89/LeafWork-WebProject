import { Router } from 'express';
import { Message } from '../models/Message.js';
import { validate, contactSchema } from '../middleware/validation.js';
import { wrap } from '../middleware/errors.js';

const router = Router();
router.post('/', validate(contactSchema), wrap(async (req, res) => {
  await Message.create(req.body);
  res.status(201).json({ message: 'Thanks! Your message was received.' });
}));
export default router;
