const { getDbWithSchemas } = require('../../helpers/db.helper');
const UserModel = require('../../../src/models/user.model');
const Database = require('../../../src/core/database');

describe('UserModel', () => {
  let model;

  beforeEach(() => {
    const db = getDbWithSchemas();
    model = new UserModel(db);
  });

  afterEach(() => {
    Database.resetInstance();
  });

  it('findByEmail() returns user with matching email', async () => {
    await model.create({ name: 'Alice', email: 'alice@test.com', password: 'hash', role: 'attendee' });
    const found = model.findByEmail('alice@test.com');
    expect(found.email).toBe('alice@test.com');
  });

  it('findByEmail() returns null for unknown email', () => {
    expect(model.findByEmail('ghost@test.com')).toBeNull();
  });
});
