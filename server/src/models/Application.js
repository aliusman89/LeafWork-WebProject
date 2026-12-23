import mongoose from 'mongoose';

// PHP `applications` table -> `applications` collection. New: a review `status` set by the organizer.
const applicationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  opportunity: { type: mongoose.Schema.Types.ObjectId, ref: 'Opportunity', required: true, index: true },
  phone: { type: String, required: true, match: /^(\+92|0)3[0-9]{2}-?[0-9]{7}$/ },
  department: { type: String, required: true, trim: true, minlength: 3, maxlength: 80 },
  motivation: { type: String, required: true, trim: true, minlength: 20, maxlength: 400 },
  attendance: {
    hours: { type: Number, min: 0, max: 24 },
    recordedAt: Date,
    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    title: String,
    organization: String,
    eventDate: Date,
  },
  status: { type: String, enum: ['pending', 'accepted', 'declined'], default: 'pending' },
}, { timestamps: true });

// Same rule as the PHP UNIQUE(user_id, opportunity_id): one application per student per opportunity.
applicationSchema.index({ user: 1, opportunity: 1 }, { unique: true });

export const Application = mongoose.model('Application', applicationSchema);
