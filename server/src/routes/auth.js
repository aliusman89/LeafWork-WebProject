import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { User, publicUser } from '../models/User.js';
import { validate, registerSchema, loginSchema } from '../middleware/validation.js';
import { requireAuth, signToken } from '../middleware/auth.js';
import { wrap } from '../middleware/errors.js';
import { config } from '../config.js';

const router = Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, skip: () => process.env.NODE_ENV === 'test',
  message: { error: 'Too many attempts. Try again in a few minutes.' } });

router.post('/register', limiter, validate(registerSchema), wrap(async (req, res) => {
  const { fullName, email, password, role, studentId, organization, inviteCode } = req.body;
  if (role === 'organizer' && (!config.organizerCode || inviteCode !== config.organizerCode)) {
    return res.status(403).json({ error: 'Invalid organizer invite code.', errors: { inviteCode: 'Invalid invite code.' } });
  }
  if (await User.findOne({ email })) return res.status(409).json({ error: 'An account with this email already exists.', errors: { email: 'Already registered.' } });
  const passwordHash = await bcrypt.hash(password, 10);      // passwords are never stored in plain text
  const user = await User.create({ fullName, email, role, passwordHash,
    ...(role === 'student' ? { studentId } : { organization }) });
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
}));

router.post('/login', limiter, validate(loginSchema), wrap(async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select('+passwordHash');
  const ok = user && await bcrypt.compare(req.body.password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: 'Incorrect email or password.' });
  res.json({ token: signToken(user), user: publicUser(user) });
}));

router.get('/me', requireAuth, wrap(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(401).json({ error: 'Account no longer exists.' });
  res.json({ user: publicUser(user) });
}));

export default router;
