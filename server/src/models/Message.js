import mongoose from 'mongoose';
// Contact form messages (the contact form is now persisted, unlike Assignment 1/2).
const messageSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 80 },
  message: { type: String, required: true, trim: true, maxlength: 500 },
}, { timestamps: true });
export const Message = mongoose.model('Message', messageSchema);
