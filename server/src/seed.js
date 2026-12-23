// Seed/demo data. Run: npm run seed   (WARNING: clears users, opportunities, applications and messages)
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { config } from './config.js';
import { User } from './models/User.js';
import { Opportunity } from './models/Opportunity.js';
import { Application } from './models/Application.js';
import { Message } from './models/Message.js';

await mongoose.connect(config.mongoUri);
await Promise.all([User.deleteMany({}), Opportunity.deleteMany({}), Application.deleteMany({}), Message.deleteMany({})]);

const DEMO_PASSWORD = process.env.SEED_PASSWORD || 'Demo1234!';     // demo accounts only
const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
const mk = (fullName, email, extra) => User.create({ fullName, email, passwordHash, ...extra });
const organizer = await mk('Leafwork Demo Organizer', 'organizer@demo.example', { role: 'organizer', organization: 'Demo Societies Network' });
const student = await mk('Ayesha Khan', 'student@demo.example', { role: 'student', studentId: '123456' });
const others = [await mk('Omar Farooq', 'omar@demo.example', { studentId: '234567' }), await mk('Hira Malik', 'hira@demo.example', { studentId: '345678' })];

const rows = [
  ['Teaching & Mentoring', 'Bright Future Foundation', 'Help school students improve their basic English, mathematics and science skills.', 'Education', 'Islamabad', '2026-11-15', '3 hours', 15, 8, '2026-11-12'],
  ['Community Food Drive', 'Helping Hands Society', 'Assist with food packaging and distribution for families in underserved communities.', 'Community Service', 'Rawalpindi', '2026-11-18', '4 hours', 20, 12, '2026-11-15'],
  ['Green Campus Initiative', 'Eco Warriors', 'Participate in a tree plantation campaign and promote environmental awareness.', 'Environment', 'NUST Campus, Islamabad', '2026-11-20', '2 hours', 25, 10, '2026-11-18'],
  ['Blood Donation Awareness', 'NUST Blood Donor Society', 'Help organize a blood donation awareness campaign and guide participants during registration.', 'Healthcare', 'Islamabad', '2026-11-23', '3 hours', 12, 5, '2026-11-20'],
  ['Animal Welfare Support', 'Paws & Care', 'Assist with animal shelter activities, food preparation and basic care support.', 'Animal Welfare', 'Rawalpindi', '2026-11-26', '3 hours', 10, 4, '2026-11-23'],
  ['Community Clean-up Drive', 'Clean Pakistan Initiative', 'Join a community clean-up campaign to improve neighbourhood cleanliness and environmental awareness.', 'Environment', 'Islamabad', '2026-11-29', '2 hours', 18, 0, '2026-11-27'],
];
const opps = [];
for (const [title, org, description, category, location, date, duration, total, available, deadline] of rows) {
  opps.push(await Opportunity.create({ title, organization: org, description, category, location, eventDate: new Date(date), duration,
    totalVolunteers: total, availableSlots: available, deadline: new Date(deadline), organizer: organizer._id }));
}

// A few applications so the organizer dashboard has something to review (slots reduced to match).
const demoApp = (user, opp, status = 'pending') => Application.create({ user: user._id, opportunity: opp._id, phone: '0300-1234567',
  department: 'Computer Science', motivation: 'I want to give my time to the community and learn from the team.', status });
for (const [u, o] of [[others[0], opps[0]], [others[1], opps[0]], [others[0], opps[2]], [student, opps[1]]]) {
  await demoApp(u, o);
  await Opportunity.updateOne({ _id: o._id }, { $inc: { availableSlots: -1 } });
}
console.log('Seeded. Demo logins (password: ' + DEMO_PASSWORD + '):\n  organizer@demo.example\n  student@demo.example');
await mongoose.disconnect();
