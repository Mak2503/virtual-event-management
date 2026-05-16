process.env.JWT_SECRET = 'test-secret';
process.env.BCRYPT_SALT_ROUNDS = '1';

jest.resetModules();
const dbKey = require.resolve('../../../src/core/database');
delete require.cache[dbKey];

const request = require('supertest');
const app = require('../../../src/app');

let token;

beforeAll(async () => {
  const user = { name: 'User', email: 'user@profile.com', password: 'pass', role: 'attendee' };
  await request(app).post('/api/v1/register').send(user);
  const loginRes = await request(app).post('/api/v1/login').send({ email: user.email, password: user.password });
  token = loginRes.body.data.token;
});

describe('User Routes', () => {
  describe('GET /api/v1/profile', () => {
    it('200 returns profile for authenticated user', async () => {
      const res = await request(app)
        .get('/api/v1/profile')
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.data.password).toBeUndefined();
      expect(res.body.data.email).toBe('user@profile.com');
    });

    it('401 without token', async () => {
      const res = await request(app).get('/api/v1/profile');
      expect(res.status).toBe(401);
    });

    it('401 with invalid token', async () => {
      const res = await request(app)
        .get('/api/v1/profile')
        .set('Authorization', 'Bearer bad.token.here');
      expect(res.status).toBe(401);
    });
  });
});
