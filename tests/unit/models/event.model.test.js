const { getDbWithSchemas } = require('../../helpers/db.helper');
const EventModel = require('../../../src/models/event.model');
const Database = require('../../../src/core/database');

describe('EventModel', () => {
  let model;

  beforeEach(() => {
    const db = getDbWithSchemas();
    model = new EventModel(db);
  });

  afterEach(() => {
    Database.resetInstance();
  });

  it('findByOrganizerId() returns events for that organizer', async () => {
    await model.create({ title: 'E1', description: 'D', date: '2026-05-01', time: '09:00', organizerId: 'org-A' });
    await model.create({ title: 'E2', description: 'D', date: '2026-05-02', time: '10:00', organizerId: 'org-B' });
    const results = model.findByOrganizerId('org-A');
    expect(results).toHaveLength(1);
    expect(results[0].organizerId).toBe('org-A');
  });

  it('findByOrganizerId() returns empty array for unknown organizer', () => {
    expect(model.findByOrganizerId('nobody')).toEqual([]);
  });
});
