import { today } from '../day.js';
import { Router } from 'express';
import { Opportunity } from '../models/Opportunity.js';
import { Application } from '../models/Application.js';
import { User } from '../models/User.js';
import { wrap } from '../middleware/errors.js';

const router = Router();

// GET /api/stats/summary   (public summary view: totals + opportunities per category)
router.get('/summary', wrap(async (req, res) => {
  const [totals, byCategory, applications, volunteers] = await Promise.all([
    Opportunity.aggregate([{ $match: { deadline: { $gte: today() } } }, { $group: { _id: null, opportunities: { $sum: 1 }, openSlots: { $sum: '$availableSlots' }, totalSlots: { $sum: '$totalVolunteers' } } }]),
    Opportunity.aggregate([{ $match: { deadline: { $gte: today() } } }, { $group: { _id: '$category', count: { $sum: 1 }, openSlots: { $sum: '$availableSlots' } } }, { $sort: { count: -1 } }]),
    Application.countDocuments(),
    User.countDocuments({ role: 'student' }),
  ]);
  const t = totals[0] || { opportunities: 0, openSlots: 0, totalSlots: 0 };
  res.json({ opportunities: t.opportunities, openSlots: t.openSlots, totalSlots: t.totalSlots, applications, volunteers,
    byCategory: byCategory.map((c) => ({ category: c._id, count: c.count, openSlots: c.openSlots })) });
}));

export default router;
