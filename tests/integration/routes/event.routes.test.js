process.env.JWT_SECRET = 'test-secret';
process.env.BCRYPT_SALT_ROUNDS = '1';
process.env.JWT_EXPIRES_IN = '1d';

const request = require('supertest');

jest.resetModules();
const dbKey = require.resolve('../../../src/core/database');
delete require.cache[dbKey];

const app = require('../../../src/app');

let organizerToken;
let attendeeToken;
let eventId;

const registerAndLogin = async (user) => {
  await request(app).post('/api/v1/register').send(user);
  const res = await request(app).post('/api/v1/login').send({ email: user.email, password: user.password });
  return res.body.data.token;
};

beforeAll(async () => {
  organizerToken = await registerAndLogin({
    name: 'Organizer', email: 'org@test.com', password: 'pass', role: 'organizer',
  });
  attendeeToken = await registerAndLogin({
    name: 'Attendee', email: 'att@test.com', password: 'pass', role: 'attendee',
  });
});

const sampleEventPayload = {
  title: 'Node Conf',
  description: 'A great event',
  date: '2026-06-01',
  time: '10:00',
};

describe('Event Routes', () => {
  describe('GET /api/v1/events', () => {
    it('200 without auth', async () => {
      const res = await request(app).get('/api/v1/events');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  describe('POST /api/v1/events', () => {
    it('201 when organizer creates event', async () => {
      const res = await request(app)
        .post('/api/v1/events')
        .set('Authorization', `Bearer ${organizerToken}`)
        .send(sampleEventPayload);
      expect(res.status).toBe(201);
      expect(res.body.data.title).toBe(sampleEventPayload.title);
      eventId = res.body.data.id;
    });

    it('401 without token', async () => {
      const res = await request(app).post('/api/v1/events').send(sampleEventPayload);
      expect(res.status).toBe(401);
    });

    it('403 when attendee tries to create', async () => {
      const res = await request(app)
        .post('/api/v1/events')
        .set('Authorization', `Bearer ${attendeeToken}`)
        .send(sampleEventPayload);
      expect(res.status).toBe(403);
    });
  });

  describe('GET /api/v1/events/:id', () => {
    it('200 returns event by id', async () => {
      const res = await request(app).get(`/api/v1/events/${eventId}`);
      expect(res.status).toBe(200);
      expect(res.body.data.id).toBe(eventId);
    });

    it('404 for unknown event id', async () => {
      const res = await request(app).get('/api/v1/events/nonexistent');
      expect(res.status).toBe(404);
    });
  });

  describe('PUT /api/v1/events/:id', () => {
    it('200 when organizer updates own event', async () => {
      const res = await request(app)
        .put(`/api/v1/events/${eventId}`)
        .set('Authorization', `Bearer ${organizerToken}`)
        .send({ title: 'Updated Conf' });
      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe('Updated Conf');
    });

    it('403 when attendee tries to update', async () => {
      const res = await request(app)
        .put(`/api/v1/events/${eventId}`)
        .set('Authorization', `Bearer ${attendeeToken}`)
        .send({ title: 'Hacked' });
      expect(res.status).toBe(403);
    });
  });

  describe('POST /api/v1/events/:id/register', () => {
    it('200 when attendee registers for event', async () => {
      const res = await request(app)
        .post(`/api/v1/events/${eventId}/register`)
        .set('Authorization', `Bearer ${attendeeToken}`);
      expect(res.status).toBe(200);
      expect(res.body.data.participants).toHaveLength(1);
    });

    it('409 when attendee registers again', async () => {
      const res = await request(app)
        .post(`/api/v1/events/${eventId}/register`)
        .set('Authorization', `Bearer ${attendeeToken}`);
      expect(res.status).toBe(409);
    });

    it('403 when organizer tries to register', async () => {
      const res = await request(app)
        .post(`/api/v1/events/${eventId}/register`)
        .set('Authorization', `Bearer ${organizerToken}`);
      expect(res.status).toBe(403);
    });
  });

  describe('DELETE /api/v1/events/:id', () => {
    it('200 when organizer deletes own event', async () => {
      const res = await request(app)
        .delete(`/api/v1/events/${eventId}`)
        .set('Authorization', `Bearer ${organizerToken}`);
      expect(res.status).toBe(200);
    });

    it('404 after deletion', async () => {
      const res = await request(app).get(`/api/v1/events/${eventId}`);
      expect(res.status).toBe(404);
    });
  });
});
