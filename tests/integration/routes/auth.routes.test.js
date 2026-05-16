process.env.JWT_SECRET = 'test-secret';
process.env.BCRYPT_SALT_ROUNDS = '1';

const request = require('supertest');
const Database = require('../../../src/core/database');

// Reset singleton before app require
const dbKey = require.resolve('../../../src/core/database');
beforeAll(() => { delete require.cache[dbKey]; });

let app;
beforeAll(() => {
  // Fresh app with a fresh singleton
  jest.resetModules();
  delete require.cache[dbKey];
  app = require('../../../src/app');
});

describe('Auth Routes', () => {
  const validUser = { name: 'Mohamed', email: 'mo@test.com', password: 'pass123', role: 'organizer' };

  describe('POST /api/v1/register', () => {
    it('201 on valid registration', async () => {
      const res = await request(app).post('/api/v1/register').send(validUser);
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeDefined();
      expect(res.body.data.user.password).toBeUndefined();
    });

    it('409 on duplicate email', async () => {
      const res = await request(app).post('/api/v1/register').send(validUser);
      expect(res.status).toBe(409);
    });

    it('500 on missing required field', async () => {
      const res = await request(app).post('/api/v1/register').send({ email: 'x@x.com' });
      expect(res.status).toBeGreaterThanOrEqual(400);
    });
  });

  describe('POST /api/v1/login', () => {
    it('200 on valid credentials', async () => {
      const res = await request(app)
        .post('/api/v1/login')
        .send({ email: validUser.email, password: validUser.password });
      expect(res.status).toBe(200);
      expect(res.body.data.token).toBeDefined();
    });

    it('401 on wrong password', async () => {
      const res = await request(app)
        .post('/api/v1/login')
        .send({ email: validUser.email, password: 'wrong' });
      expect(res.status).toBe(401);
    });

    it('401 on unknown email', async () => {
      const res = await request(app)
        .post('/api/v1/login')
        .send({ email: 'nobody@test.com', password: 'pw' });
      expect(res.status).toBe(401);
    });
  });
});
