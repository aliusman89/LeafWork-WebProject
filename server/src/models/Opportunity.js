import mongoose from 'mongoose';

export const CATEGORIES = ['Education', 'Environment', 'Healthcare', 'Community Service', 'Animal Welfare'];

// PHP `opportunities` table -> `opportunities` collection. `organizer` links to the owning user.
const opportunitySchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 3, maxlength: 100 },
  organization: { type: String, required: true, trim: true, maxlength: 80 },
  description: { type: String, required: true, trim: true, minlength: 10, maxlength: 500 },
  category: { type: String, required: true, enum: CATEGORIES },
  location: { type: String, required: true, trim: true, maxlength: 80 },
  eventDate: { type: Date, required: true },
  duration: { type: String, required: true, trim: true, maxlength: 30 },
  totalVolunteers: { type: Number, required: true, min: 1, max: 500 },
  availableSlots: { type: Number, required: true, min: 0 },
  deadline: { type: Date, required: true },
  organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
}, { timestamps: true });

export const Opportunity = mongoose.model('Opportunity', opportunitySchema);
