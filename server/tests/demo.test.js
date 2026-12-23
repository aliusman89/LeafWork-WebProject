import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import { localDatabase } from '../localDatabase.js';

test('demo seed supports organizer verification and student retrieval after reconnecting', async () => {
  const db = await localDatabase();
  try {
    process.env.SEED_PASSWORD = 'Demo1234!';
    await import('../src/seed.js');
    const api = request((await import('../../api/index.mjs')).default);
    await Promise.all([
      api.get('/api/health').expect(200, { ok: true }),
      api.get('/api/opportunities?limit=1').expect(200).expect(res => assert.equal(res.body.opportunities.length, 1)),
    ]);
    async function login(role) {
      const response = await api.post('/api/auth/login').send({
        email: role + '@demo.example', password: process.env.SEED_PASSWORD,
      }).expect(200);
      return 'Bearer ' + response.body.token;
    }
    const student = await login('student');
    const organizer = await login('organizer');
    const mine = () => api.get('/api/applications/mine').set('Authorization', student).expect(200);
    const accepted = (await mine()).body.applications.find(a => a.status === 'accepted');
    await api.patch('/api/applications/' + accepted._id + '/attendance')
      .set('Authorization', organizer).send({ hours: 2 }).expect(200);
    const record = (await mine()).body.applications.find(a => a._id === accepted._id);
    assert.equal(record.attendance.hours, 2);
    assert.equal(record.attendance.title, 'Community Clean-up Drive');
  } finally {
    await mongoose.disconnect();
    await db.stop();
  }
});
