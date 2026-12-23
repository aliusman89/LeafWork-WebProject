import { today } from '../day.js';
import { Router } from 'express';
import { Opportunity } from '../models/Opportunity.js';
import { Application } from '../models/Application.js';
import { validate, attendanceSchema, applicationCreateSchema, applicationUpdateSchema, statusSchema } from '../middleware/validation.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { wrap, checkId } from '../middleware/errors.js';
import mongoose from 'mongoose';

const router = Router();
router.param('id', checkId);

const freeSlot = (oppId) => Opportunity.updateOne({ _id: oppId, $expr: { $lt: ['$availableSlots', '$totalVolunteers'] } }, { $inc: { availableSlots: 1 } });

// GET /api/applications/mine   (student: own applications)
router.get('/mine', requireAuth, requireRole('student'), wrap(async (req, res) => {
  const applications = await Application.find({ user: req.user.id })
    .populate('opportunity', 'title organization location eventDate').sort({ createdAt: -1 });
  res.json({ applications });
}));

// POST /api/applications   (student applies)
router.post('/', requireAuth, requireRole('student'), validate(applicationCreateSchema), wrap(async (req, res) => {
  const { opportunityId, ...fields } = req.body;
  if (!mongoose.isValidObjectId(opportunityId)) return res.status(400).json({ error: 'Invalid opportunity id.' });
  // Atomic step: take a slot only if one is left (two students cannot take the last slot together).
  const opportunity = await Opportunity.findOneAndUpdate({ _id: opportunityId, deadline: { $gte: today() }, availableSlots: { $gt: 0 } }, { $inc: { availableSlots: -1 } }, { new: true });
  if (!opportunity) {
    const opportunityState = await Opportunity.findById(opportunityId);
    return opportunityState
      ? res.status(409).json({ error: opportunityState.availableSlots ? 'Applications have closed.' : 'Currently Fully Booked.' })
      : res.status(404).json({ error: 'Opportunity not found.' });
  }
  try {
    const application = await Application.create({ ...fields, user: req.user.id, opportunity: opportunityId });
    res.status(201).json({ application, opportunity, message: 'Your application has been submitted successfully! Thank you for choosing to make a difference.' });
  } catch (err) {
    await Opportunity.updateOne({ _id: opportunityId }, { $inc: { availableSlots: 1 } });   // give the slot back
    if (err.code === 11000) return res.status(409).json({ error: 'You have already applied for this opportunity.' });
    throw err;
  }
}));

async function loadOwnApplication(req, res) {
  const app = await Application.findById(req.params.id);
  if (!app) { res.status(404).json({ error: 'Application not found.' }); return null; }
  if (String(app.user) !== req.user.id) { res.status(403).json({ error: 'You can only change your own applications.' }); return null; }
  return app;
}

router.put('/:id', requireAuth, requireRole('student'), validate(applicationUpdateSchema), wrap(async (req, res) => {
  const app = await loadOwnApplication(req, res); if (!app) return;
  if (app.status !== 'pending') return res.status(409).json({ error: 'Only pending applications can be edited.' });
  const application = await Application.findOneAndUpdate({ _id: app._id, status: 'pending' }, req.body, { new: true });
  if (!application) return res.status(409).json({ error: 'Application changed. Refresh and retry.' });
  res.json({ application, message: 'Application updated.' });
}));

router.delete('/:id', requireAuth, requireRole('student'), wrap(async (req, res) => {
  const app = await loadOwnApplication(req, res); if (!app) return;
  const removed = await Application.findOneAndDelete({ _id: app._id, status: app.status, 'attendance.hours': { $exists: false } });
  if (!removed) return res.status(409).json({ error: 'Reviewed attendance is permanent or the application changed.' });
  if (app.status !== 'declined') await freeSlot(app.opportunity);   // declined applications already freed theirs
  res.status(204).end();
}));

// PATCH /api/applications/:id/status   (organizer of that opportunity accepts or declines)
router.patch('/:id/status', requireAuth, requireRole('organizer'), validate(statusSchema), wrap(async (req, res) => {
  const app = await Application.findById(req.params.id).populate('opportunity', 'organizer');
  if (!app) return res.status(404).json({ error: 'Application not found.' });
  if (String(app.opportunity.organizer) !== req.user.id) return res.status(403).json({ error: 'This application is not for one of your opportunities.' });
  if (app.status !== 'pending') return res.status(409).json({ error: 'This application was already reviewed.' });
  const application = await Application.findOneAndUpdate({ _id: app._id, status: 'pending' }, { status: req.body.status }, { new: true });
  if (!application) return res.status(409).json({ error: 'Application changed. Refresh and retry.' });
  if (application.status === 'declined') await freeSlot(app.opportunity._id);
  res.json({ application });
}));

router.patch('/:id/attendance', requireAuth, requireRole('organizer'), validate(attendanceSchema), wrap(async (req, res) => {
  const app = await Application.findById(req.params.id).populate('opportunity');
  const event = app?.opportunity;
  if (!event) return res.status(404).json({ error: 'Application or event missing.' });
  if (String(event.organizer) !== req.user.id) return res.status(403).json({ error: 'Only the event organizer can verify attendance.' });
  if (event.eventDate > today()) return res.status(409).json({ error: 'Wait until the event date.' });

  // Snapshot event details so the printed record stays accurate after listing edits.
  const attendance = {
    hours: req.body.hours, recordedAt: new Date(), recordedBy: req.user.id,
    title: event.title, organization: event.organization, eventDate: event.eventDate,
  };
  const application = await Application.findOneAndUpdate(
    { _id: app._id, status: 'accepted', 'attendance.hours': { $exists: false } },
    { $set: { attendance } }, { new: true, runValidators: true });
  if (!application) return res.status(409).json({ error: 'Only accepted volunteers without attendance can be verified.' });
  res.json({ application });
}));

export default router;
