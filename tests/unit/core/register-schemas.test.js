const { getFreshDatabase } = require('../../helpers/db.helper');
const registerSchemas = require('../../../src/core/register-schemas');
const Database = require('../../../src/core/database');

describe('registerSchemas', () => {
  let db;

  beforeEach(() => {
    const Database = getFreshDatabase();
    db = Database.getInstance();
  });

  afterEach(() => {
    Database.resetInstance();
  });

  it('registers both users and events tables', () => {
    registerSchemas(db);
    expect(db.find('users')).toEqual([]);
    expect(db.find('events')).toEqual([]);
  });

  it('throws for invalid db argument', () => {
    expect(() => registerSchemas({})).toThrow('Invalid database instance');
  });

  it('validates email format on users table', async () => {
    registerSchemas(db);
    await expect(
      db.create('users', { name: 'X', email: 'not-an-email', password: 'pw', role: 'attendee' })
    ).rejects.toThrow('email is invalid');
  });

  it('validates role on users table', async () => {
    registerSchemas(db);
    await expect(
      db.create('users', { name: 'X', email: 'x@x.com', password: 'pw', role: 'admin' })
    ).rejects.toThrow('role must be organizer or attendee');
  });

  it('applies default empty participants array on events', async () => {
    registerSchemas(db);
    const event = await db.create('events', {
      title: 'T', description: 'D', date: '2026-06-01', time: '10:00', organizerId: 'org-1',
    });
    expect(event.participants).toEqual([]);
  });
});
