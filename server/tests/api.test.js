// API tests. They need a MongoDB test database:  MONGODB_URI_TEST=mongodb://127.0.0.1:27017/leafwork_test npm test
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';

const testUri = process.env.MONGODB_URI_TEST;
if (!testUri) console.log('MONGODB_URI_TEST not set: API tests skipped.');

describe('Leafwork API', { skip: !testUri }, () => {
  let app; const ctx = {};
  const post = (url, body, token) => { const r = request(app).post(url).send(body); return token ? r.set('Authorization', 'Bearer ' + token) : r; };
  const auth = (r, token) => r.set('Authorization', 'Bearer ' + token);
  const student = (n) => ({ fullName: 'Student ' + n, email: `s${n}@test.example`, password: 'password123', role: 'student', studentId: '10000' + n });
  const form = { phone: '0300-1234567', department: 'Computer Science', motivation: 'I want to help my community and learn new skills.' };
  const oppBody = { title: 'Test Drive', organization: 'Test Org', description: 'A valid description for the test.', category: 'Environment',
    location: 'Islamabad', eventDate: '2026-12-20', deadline: '2026-12-15', duration: '2 hours', totalVolunteers: 2 };

  before(async () => {
    process.env.NODE_ENV = 'test'; process.env.MONGODB_URI = testUri; process.env.JWT_SECRET = 'test-secret-test-secret'; process.env.ORGANIZER_INVITE_CODE = 'invite-123';
    app = (await import('../src/app.js')).default;
    await mongoose.connect(testUri);
    assert.ok(mongoose.connection.name.includes('test'), 'Refusing to wipe a database whose name does not contain "test"');
    await mongoose.connection.dropDatabase();
  });
  after(async () => { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); });

  it('1. rejects invalid registration (422 with field errors)', async () => {
    const res = await post('/api/auth/register', { fullName: 'X', email: 'bad', password: '1' });
    assert.equal(res.status, 422); assert.ok(res.body.errors.email && res.body.errors.password);
  });
  it('2. registers students and organizer, hashes passwords, blocks duplicate email', async () => {
    for (const n of [1, 2]) { const r = await post('/api/auth/register', student(n)); assert.equal(r.status, 201); ctx['s' + n] = r.body.token; }
    assert.equal((await post('/api/auth/register', student(1))).status, 409);
    const bad = await post('/api/auth/register', { fullName: 'Org One', email: 'o1@test.example', password: 'password123', role: 'organizer', organization: 'Org', inviteCode: 'wrong' });
    assert.equal(bad.status, 403);
    const org = await post('/api/auth/register', { fullName: 'Org One', email: 'o1@test.example', password: 'password123', role: 'organizer', organization: 'Org', inviteCode: 'invite-123' });
    assert.equal(org.status, 201); ctx.o1 = org.body.token;
    const org2 = await post('/api/auth/register', { fullName: 'Org Two', email: 'o2@test.example', password: 'password123', role: 'organizer', organization: 'Org2', inviteCode: 'invite-123' });
    ctx.o2 = org2.body.token;
    const stored = await mongoose.connection.db.collection('users').findOne({ email: 's1@test.example' });
    assert.notEqual(stored.passwordHash, 'password123');
  });
  it('3. login works; wrong password gives 401; /me needs a token', async () => {
    assert.equal((await post('/api/auth/login', { email: 's1@test.example', password: 'password123' })).status, 200);
    assert.equal((await post('/api/auth/login', { email: 's1@test.example', password: 'wrongpass' })).status, 401);
    assert.equal((await request(app).get('/api/auth/me')).status, 401);
  });
  it('4. unauthorized: anonymous and student cannot create opportunities', async () => {
    assert.equal((await post('/api/opportunities', oppBody)).status, 401);
    assert.equal((await post('/api/opportunities', oppBody, ctx.s1)).status, 403);
  });
  it('5. organizer creates (201); invalid data gives 422', async () => {
    const res = await post('/api/opportunities', oppBody, ctx.o1);
    assert.equal(res.status, 201); assert.equal(res.body.opportunity.availableSlots, 2); ctx.opp = res.body.opportunity._id;
    assert.equal((await post('/api/opportunities', { ...oppBody, title: 'x', deadline: '2027-01-01' }, ctx.o1)).status, 422);
  });
  it('6. student applies: slot drops, duplicate 409, invalid 422', async () => {
    assert.equal((await post('/api/applications', { ...form, phone: '123', opportunityId: ctx.opp }, ctx.s1)).status, 422);
    const res = await post('/api/applications', { ...form, opportunityId: ctx.opp }, ctx.s1);
    assert.equal(res.status, 201); assert.equal(res.body.opportunity.availableSlots, 1); ctx.app1 = res.body.application._id;
    assert.equal((await post('/api/applications', { ...form, opportunityId: ctx.opp }, ctx.s1)).status, 409);
  });
  it('7. fully booked rejects with 409', async () => {
    assert.equal((await post('/api/applications', { ...form, opportunityId: ctx.opp }, ctx.s2)).status, 201);
    const r = await post('/api/applications', { ...form, opportunityId: ctx.opp }, (await post('/api/auth/register', student(3))).body.token);
    assert.equal(r.status, 409); assert.match(r.body.error, /Fully Booked/);
  });
  it('8. ownership: other student cannot edit or withdraw (403); owner can edit', async () => {
    assert.equal((await auth(request(app).put('/api/applications/' + ctx.app1).send(form), ctx.s2)).status, 403);
    assert.equal((await auth(request(app).delete('/api/applications/' + ctx.app1), ctx.s2)).status, 403);
    const ok = await auth(request(app).put('/api/applications/' + ctx.app1).send({ ...form, department: 'Software Engineering' }), ctx.s1);
    assert.equal(ok.status, 200); assert.equal(ok.body.application.department, 'Software Engineering');
  });
  it('9. role/ownership: other organizer cannot review or delete; owner reviews', async () => {
    assert.equal((await auth(request(app).patch(`/api/applications/${ctx.app1}/status`).send({ status: 'accepted' }), ctx.o2)).status, 403);
    assert.equal((await auth(request(app).delete('/api/opportunities/' + ctx.opp), ctx.o2)).status, 403);
    assert.equal((await auth(request(app).patch(`/api/applications/${ctx.app1}/status`).send({ status: 'accepted' }), ctx.o1)).status, 200);
    assert.equal((await auth(request(app).patch(`/api/applications/${ctx.app1}/status`).send({ status: 'declined' }), ctx.o1)).status, 409);
  });
  it('10. declining frees a slot; withdrawing frees a slot', async () => {
    const list = await auth(request(app).get(`/api/opportunities/${ctx.opp}/applications`), ctx.o1);
    const second = list.body.applications.find((a) => a.status === 'pending');
    await auth(request(app).patch(`/api/applications/${second._id}/status`).send({ status: 'declined' }), ctx.o1);
    assert.equal((await request(app).get('/api/opportunities/' + ctx.opp)).body.opportunity.availableSlots, 1);
    assert.equal((await auth(request(app).delete('/api/applications/' + ctx.app1), ctx.s1)).status, 204);
    assert.equal((await request(app).get('/api/opportunities/' + ctx.opp)).body.opportunity.availableSlots, 2);
  });
  it('11. search/filter and summary view; bad id gives 400; unknown id 404', async () => {
    assert.equal((await request(app).get('/api/opportunities').query({ q: 'test drive', category: 'Environment', availability: 'available' })).body.opportunities.length, 1);
    assert.equal((await request(app).get('/api/opportunities').query({ q: '.*' })).body.opportunities.length, 0);   // regex characters are plain text
    const sum = await request(app).get('/api/stats/summary');
    assert.equal(sum.status, 200); assert.equal(sum.body.opportunities, 1);
    assert.equal((await request(app).get('/api/opportunities/abc')).status, 400);
    assert.equal((await request(app).get('/api/opportunities/64b7f0f4f4f4f4f4f4f4f4f4')).status, 404);
  });
  it('12. owner deletes opportunity (204) and applicants are removed', async () => {
    assert.equal((await auth(request(app).delete('/api/opportunities/' + ctx.opp), ctx.o1)).status, 204);
    assert.equal(await mongoose.connection.db.collection('applications').countDocuments({}), 0);
  });
});
