const UserController = require('../../../src/controllers/user.controller');

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json   = jest.fn().mockReturnValue(res);
  return res;
};

describe('UserController', () => {
  let controller;
  let userService;

  beforeEach(() => {
    userService = { getProfile: jest.fn() };
    controller = new UserController({ userService });
  });

  it('profile() returns the user profile from userService', async () => {
    const profile = { id: 'u-1', name: 'Alice', role: 'attendee' };
    userService.getProfile.mockReturnValue(profile);

    const req = { user: { id: 'u-1' } };
    const res = mockRes();

    await controller.profile(req, res);

    expect(userService.getProfile).toHaveBeenCalledWith('u-1');
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ data: profile }));
  });
});
