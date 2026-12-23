import { today } from '../day.js';
import { Router } from 'express';
import { Opportunity } from '../models/Opportunity.js';
import { Application } from '../models/Application.js';
import { validate, opportunitySchema } from '../middleware/validation.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { wrap, checkId } from '../middleware/errors.js';

const router = Router();
router.param('id', checkId);
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');   // user text can never act as a regex
const str = (v) => (typeof v === 'string' ? v.trim() : '');

// GET /api/opportunities?q=&category=&location=&availability=&sort=&limit=   (public search + filter)
router.get('/', wrap(async (req, res) => {
  const { q, category, location, availability, sort } = req.query;
  const filter = { deadline: { $gte: today() } };
  if (str(q)) { const rx = new RegExp(escapeRegex(str(q)), 'i'); filter.$or = [{ title: rx }, { organization: rx }, { description: rx }]; }
  if (str(category) && category !== 'all') filter.category = str(category);
  if (str(location) && location !== 'all') filter.location = new RegExp(escapeRegex(str(location)), 'i');
  if (availability === 'available') filter.availableSlots = { $gt: 0 };
  if (availability === 'full') filter.availableSlots = 0;
  const order = sort === 'slots' ? { availableSlots: -1, eventDate: 1 } : { eventDate: 1 };
  const limit = Math.min(Number(req.query.limit) || 100, 100);
  res.json({ opportunities: await Opportunity.find(filter).sort(order).limit(limit) });
}));

// GET /api/opportunities/mine   (organizer: own listings + applicant counts per status)
router.get('/mine', requireAuth, requireRole('organizer'), wrap(async (req, res) => {
  const opps = await Opportunity.find({ organizer: req.user.id }).sort({ eventDate: 1 });
  const rows = await Application.aggregate([
    { $match: { opportunity: { $in: opps.map((o) => o._id) } } },
    { $group: { _id: { o: '$opportunity', s: '$status' }, n: { $sum: 1 } } }]);
  const result = opps.map((o) => {
    const counts = { pending: 0, accepted: 0, declined: 0 };
    rows.filter((r) => String(r._id.o) === String(o._id)).forEach((r) => { counts[r._id.s] = r.n; });
    return { ...o.toObject(), counts };
  });
  res.json({ opportunities: result });
}));

router.get('/:id', wrap(async (req, res) => {
  const opportunity = await Opportunity.findById(req.params.id);
  if (!opportunity) return res.status(404).json({ error: 'Opportunity not found.' });
  res.json({ opportunity });
}));

router.post('/', requireAuth, requireRole('organizer'), validate(opportunitySchema), wrap(async (req, res) => {
  const opportunity = await Opportunity.create({ ...req.body, availableSlots: req.body.totalVolunteers, organizer: req.user.id });
  res.status(201).json({ opportunity });
}));

// Ownership check helper: organizers may only change their own opportunities.
async function loadOwned(req, res) {
  const opp = await Opportunity.findById(req.params.id);
  if (!opp) { res.status(404).json({ error: 'Opportunity not found.' }); return null; }
  if (String(opp.organizer) !== req.user.id) { res.status(403).json({ error: 'You can only change your own opportunities.' }); return null; }
  return opp;
}

router.put('/:id', requireAuth, requireRole('organizer'), validate(opportunitySchema), wrap(async (req, res) => {
  const opp = await loadOwned(req, res); if (!opp) return;
  const filled = opp.totalVolunteers - opp.availableSlots;
  if (req.body.totalVolunteers < filled) {
    return res.status(422).json({ error: 'Please fix the highlighted fields.', errors: { totalVolunteers: `${filled} volunteers have already signed up.` } });
  }
  Object.assign(opp, req.body, { availableSlots: req.body.totalVolunteers - filled });
  await opp.save();
  res.json({ opportunity: opp });
}));

router.delete('/:id', requireAuth, requireRole('organizer'), wrap(async (req, res) => {
  const opp = await loadOwned(req, res); if (!opp) return;
  if (await Application.exists({ opportunity: opp._id, 'attendance.hours': { $exists: true } })) {
    return res.status(409).json({ error: 'Events with attendance records must be retained.' });
  }
  await Application.deleteMany({ opportunity: opp._id, 'attendance.hours': { $exists: false } });
  await opp.deleteOne();
  res.status(204).end();
}));

// GET /api/opportunities/:id/applications   (owner organizer sees applicants)
router.get('/:id/applications', requireAuth, requireRole('organizer'), wrap(async (req, res) => {
  const opp = await loadOwned(req, res); if (!opp) return;
  const applications = await Application.find({ opportunity: opp._id }).populate('user', 'fullName email studentId').sort({ createdAt: -1 });
  res.json({ applications });
}));

export default router;
