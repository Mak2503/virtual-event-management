process.env.JWT_SECRET = 'test-secret';
process.env.BCRYPT_SALT_ROUNDS = '1'; // fast for tests

const AuthService = require('../../../src/services/auth.service');

const makeUserModel = (overrides = {}) => ({
  findByEmail: jest.fn().mockReturnValue(null),
  create: jest.fn(),
  ...overrides,
});

describe('AuthService', () => {
  let service;
  let userModel;

  beforeEach(() => {
    userModel = makeUserModel();
    service = new AuthService({ userModel });
  });

  // ── register ──────────────────────────────
  describe('register()', () => {
    it('creates a user and returns a token', async () => {
      userModel.create.mockResolvedValue({
        id: 'u-1',
        name: 'Mohamed',
        email: 'mo@test.com',
        password: 'hashed',
        role: 'organizer',
        createdAt: new Date().toISOString(),
        updatedAt: null,
      });

      const result = await service.register({
        name: 'Mohamed', email: 'mo@test.com', password: 'pass123', role: 'organizer',
      });

      expect(result.token).toBeDefined();
      expect(result.user.password).toBeUndefined();
      expect(userModel.create).toHaveBeenCalledTimes(1);
    });

    it('throws 409 when email is already registered', async () => {
      userModel.findByEmail.mockReturnValue({ id: 'existing' });

      await expect(
        service.register({ name: 'X', email: 'dup@test.com', password: 'pw', role: 'attendee' })
      ).rejects.toMatchObject({ statusCode: 409, message: 'Email already registered' });
    });
  });

  // ── login ─────────────────────────────────
  describe('login()', () => {
    it('returns a token for valid credentials', async () => {
      const bcrypt = require('bcrypt');
      const hashed = await bcrypt.hash('correct', 1);

      userModel.findByEmail.mockReturnValue({
        id: 'u-1', email: 'mo@test.com', password: hashed, role: 'attendee',
        createdAt: new Date().toISOString(),
      });

      const result = await service.login({ email: 'mo@test.com', password: 'correct' });
      expect(result.token).toBeDefined();
      expect(result.user.password).toBeUndefined();
    });

    it('throws 401 for wrong password', async () => {
      const bcrypt = require('bcrypt');
      const hashed = await bcrypt.hash('right', 1);
      userModel.findByEmail.mockReturnValue({ id: 'u-1', email: 'x@x.com', password: hashed, role: 'attendee' });

      await expect(service.login({ email: 'x@x.com', password: 'wrong' }))
        .rejects.toMatchObject({ statusCode: 401 });
    });

    it('throws 401 for non-existent email', async () => {
      userModel.findByEmail.mockReturnValue(null);
      await expect(service.login({ email: 'no@no.com', password: 'pw' }))
        .rejects.toMatchObject({ statusCode: 401 });
    });
  });

  // ── sanitizeUser ──────────────────────────
  describe('sanitizeUser()', () => {
    it('strips the password field', () => {
      const result = service.sanitizeUser({ id: '1', name: 'A', email: 'a@b.com', password: 'secret' });
      expect(result.password).toBeUndefined();
      expect(result.name).toBe('A');
    });
  });
});
