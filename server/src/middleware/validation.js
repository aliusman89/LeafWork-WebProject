// validation.js: zod schemas. The server validates everything; the React form checks are only a convenience.
import { z } from 'zod';
import { CATEGORIES } from '../models/Opportunity.js';

export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body ?? {});
  if (!result.success) {
    const errors = {};
    for (const issue of result.error.issues) {
      const key = issue.path[0] ?? 'form';
      if (!errors[key]) errors[key] = issue.message;
    }
    return res.status(422).json({ error: 'Please fix the highlighted fields.', errors });
  }
  req.body = result.data;      // only known, cleaned fields continue (blocks mass assignment)
  next();
};

export const registerSchema = z.object({
  fullName: z.string().trim().min(3, 'Name must be at least 3 characters.').max(60),
  email: z.string().trim().toLowerCase().email('Enter a valid email address.').max(80),
  password: z.string().min(8, 'Password must be at least 8 characters.').max(72),
  role: z.enum(['student', 'organizer']).default('student'),
  studentId: z.string().trim().regex(/^[0-9]{5,10}$/, 'Student ID must be 5 to 10 digits.').optional(),
  organization: z.string().trim().min(2, 'Organization name is required.').max(80).optional(),
  inviteCode: z.string().max(100).optional(),
}).superRefine((d, ctx) => {
  if (d.role === 'student' && !d.studentId) ctx.addIssue({ code: 'custom', path: ['studentId'], message: 'Student ID is required.' });
  if (d.role === 'organizer' && !d.organization) ctx.addIssue({ code: 'custom', path: ['organization'], message: 'Organization name is required.' });
});

export const loginSchema = z.object({ email: z.string().trim().toLowerCase(), password: z.string().max(72) });

export const opportunitySchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters.').max(100),
  organization: z.string().trim().min(2, 'Organization is required.').max(80),
  description: z.string().trim().min(10, 'Description must be at least 10 characters.').max(500),
  category: z.enum(CATEGORIES, { errorMap: () => ({ message: 'Choose a valid category.' }) }),
  location: z.string().trim().min(2, 'Location is required.').max(80),
  eventDate: z.coerce.date({ errorMap: () => ({ message: 'Enter a valid event date.' }) }),
  deadline: z.coerce.date({ errorMap: () => ({ message: 'Enter a valid deadline.' }) }),
  duration: z.string().trim().min(1, 'Duration is required.').max(30),
  totalVolunteers: z.coerce.number({ invalid_type_error: 'Enter a number.' }).int().min(1, 'At least 1 volunteer.').max(500),
}).refine((d) => d.deadline <= d.eventDate, { path: ['deadline'], message: 'Deadline must be on or before the event date.' });

const applicationFields = z.object({
  phone: z.string().trim().regex(/^(\+92|0)3[0-9]{2}-?[0-9]{7}$/, 'Use a Pakistani mobile number like 0300-1234567.'),
  department: z.string().trim().min(3, 'Department must be at least 3 characters.').max(80),
  motivation: z.string().trim().min(20, 'Motivation must be at least 20 characters.').max(400),
});
export const applicationUpdateSchema = applicationFields;
export const applicationCreateSchema = applicationFields.extend({ opportunityId: z.string() });
export const statusSchema = z.object({ status: z.enum(['accepted', 'declined'], { errorMap: () => ({ message: 'Status must be accepted or declined.' }) }) });
export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Name is required.').max(60),
  email: z.string().trim().email('Enter a valid email address.').max(80),
  message: z.string().trim().min(10, 'Message must be at least 10 characters.').max(500),
});

export const attendanceSchema = z.object({ hours: z.number().min(0).max(24).multipleOf(0.25) });
