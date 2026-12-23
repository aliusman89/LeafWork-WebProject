import mongoose from 'mongoose';

// PHP `users` table -> `users` collection. Adds a role for role-based access.
const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true, minlength: 3, maxlength: 60 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 80 },
  studentId: { type: String, match: /^[0-9]{5,10}$/ },          // students only
  organization: { type: String, trim: true, maxlength: 80 },     // organizers only
  role: { type: String, enum: ['student', 'organizer'], default: 'student' },
  passwordHash: { type: String, required: true, select: false },
}, { timestamps: true });

export const User = mongoose.model('User', userSchema);
export const publicUser = (u) => ({ id: u._id, fullName: u.fullName, email: u.email, role: u.role, studentId: u.studentId, organization: u.organization });
