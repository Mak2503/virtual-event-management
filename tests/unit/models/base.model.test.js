const { getDbWithSchemas } = require('../../helpers/db.helper');
const BaseModel = require('../../../src/models/base.model');
const Database = require('../../../src/core/database');

describe('BaseModel', () => {
  let model;

  beforeEach(() => {
    const db = getDbWithSchemas();
    model = new BaseModel('events', db);
  });

  afterEach(() => {
    Database.resetInstance();
  });

  it('creates a record via create()', async () => {
    const event = await model.create({
      title: 'Test', description: 'Desc', date: '2026-05-20',
      time: '10:00', organizerId: 'org-1',
    });
    expect(event.id).toBeDefined();
    expect(event.title).toBe('Test');
  });

  it('findAll() returns all records', async () => {
    await model.create({ title: 'A', description: 'D', date: '2026-05-01', time: '09:00', organizerId: 'o1' });
    await model.create({ title: 'B', description: 'D', date: '2026-05-02', time: '09:00', organizerId: 'o1' });
    expect(model.findAll()).toHaveLength(2);
  });

  it('findById() returns correct record', async () => {
    const e = await model.create({ title: 'X', description: 'D', date: '2026-05-01', time: '09:00', organizerId: 'o1' });
    expect(model.findById(e.id).id).toBe(e.id);
  });

  it('findById() returns null for unknown id', () => {
    expect(model.findById('nonexistent')).toBeNull();
  });

  it('findOne() returns matching record', async () => {
    await model.create({ title: 'Match', description: 'D', date: '2026-05-01', time: '09:00', organizerId: 'org-99' });
    const found = model.findOne({ organizerId: 'org-99' });
    expect(found.organizerId).toBe('org-99');
  });

  it('update() modifies fields', async () => {
    const e = await model.create({ title: 'Old', description: 'D', date: '2026-05-01', time: '09:00', organizerId: 'o1' });
    const updated = await model.update(e.id, { title: 'New' });
    expect(updated.title).toBe('New');
  });

  it('delete() removes the record', async () => {
    const e = await model.create({ title: 'Del', description: 'D', date: '2026-05-01', time: '09:00', organizerId: 'o1' });
    await model.delete(e.id);
    expect(model.findById(e.id)).toBeNull();
  });
});
