const UserService = require('../../../src/services/user.service');

const makeUserModel = (overrides = {}) => ({
  findById: jest.fn(),
  ...overrides,
});

describe('UserService', () => {
  let service;
  let userModel;

  beforeEach(() => {
    userModel = makeUserModel();
    service = new UserService({ userModel });
  });

  it('getProfile() returns user without password', () => {
    userModel.findById.mockReturnValue({
      id: 'u-1', name: 'Alice', email: 'a@a.com', password: 'hash', role: 'attendee',
    });

    const profile = service.getProfile('u-1');
    expect(profile.password).toBeUndefined();
    expect(profile.name).toBe('Alice');
  });

  it('getProfile() throws 404 for unknown user', () => {
    userModel.findById.mockReturnValue(null);
    expect(() => service.getProfile('bad-id')).toThrow(expect.objectContaining({ statusCode: 404 }));
  });
});
