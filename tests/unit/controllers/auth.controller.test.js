const AuthController = require('../../../src/controllers/auth.controller');

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json   = jest.fn().mockReturnValue(res);
  return res;
};

describe('AuthController', () => {
  let controller;
  let authService;

  beforeEach(() => {
    authService = {
      register: jest.fn(),
      login:    jest.fn(),
    };
    controller = new AuthController({ authService });
  });

  describe('register()', () => {
    it('calls authService.register and returns 201', async () => {
      const payload = { user: { id: '1' }, token: 'tok' };
      authService.register.mockResolvedValue(payload);

      const req = { body: { name: 'Mo', email: 'mo@x.com', password: 'pw', role: 'organizer' } };
      const res = mockRes();

      await controller.register(req, res);

      expect(authService.register).toHaveBeenCalledWith(req.body);
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ success: true, data: payload })
      );
    });
  });

  describe('login()', () => {
    it('calls authService.login and returns 200', async () => {
      const payload = { user: { id: '1' }, token: 'tok' };
      authService.login.mockResolvedValue(payload);

      const req = { body: { email: 'mo@x.com', password: 'pw' } };
      const res = mockRes();

      await controller.login(req, res);

      expect(authService.login).toHaveBeenCalledWith(req.body);
      expect(res.status).toHaveBeenCalledWith(200);
    });
  });
});
