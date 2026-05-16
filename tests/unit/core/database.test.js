const { getFreshDatabase } = require('../../helpers/db.helper');

describe('Database (core)', () => {
  let Database;
  let db;

  beforeEach(() => {
    Database = getFreshDatabase();
    db = Database.getInstance();
    db.registerTable('items', {
      name: { type: 'string', required: true },
      qty:  { type: 'number', required: false, default: 0 },
    });
  });

  afterEach(() => {
    Database.resetInstance();
  });

  // ── Singleton ──────────────────────────────
  describe('Singleton', () => {
    it('returns the same instance on repeated calls', () => {
      const a = Database.getInstance();
      const b = Database.getInstance();
      expect(a).toBe(b);
    });

    it('throws if constructed directly a second time', () => {
      expect(() => new Database()).toThrow('Database instance already exists.');
    });
  });

  // ── registerTable ──────────────────────────
  describe('registerTable', () => {
    it('registers a new table successfully', () => {
      db.registerTable('logs', {});
      expect(db.find('logs')).toEqual([]);
    });

    it('throws when registering an already registered table', () => {
      expect(() => db.registerTable('items', {})).toThrow('already registered');
    });
  });

  // ── create ─────────────────────────────────
  describe('create', () => {
    it('creates a record and assigns a uuid id', async () => {
      const record = await db.create('items', { name: 'Pencil' });
      expect(record.id).toBeDefined();
      expect(record.name).toBe('Pencil');
      expect(record.qty).toBe(0); // default applied
      expect(record.createdAt).toBeDefined();
    });

    it('throws on required field missing', async () => {
      await expect(db.create('items', { qty: 5 })).rejects.toThrow('required');
    });

    it('throws on wrong type', async () => {
      await expect(db.create('items', { name: 'Pen', qty: 'five' })).rejects.toThrow('expected number');
    });
  });

  // ── find ───────────────────────────────────
  describe('find', () => {
    beforeEach(async () => {
      await db.create('items', { name: 'Apple',  qty: 10 });
      await db.create('items', { name: 'Banana', qty: 5  });
      await db.create('items', { name: 'Cherry', qty: 5  });
    });

    it('returns all records', () => {
      expect(db.find('items')).toHaveLength(3);
    });

    it('filters by where clause', () => {
      const results = db.find('items', { where: { qty: 5 } });
      expect(results).toHaveLength(2);
      expect(results.every(r => r.qty === 5)).toBe(true);
    });

    it('sorts ascending by field', () => {
      const results = db.find('items', { sortBy: 'name', order: 'asc' });
      expect(results.map(r => r.name)).toEqual(['Apple', 'Banana', 'Cherry']);
    });

    it('sorts descending by field', () => {
      const results = db.find('items', { sortBy: 'name', order: 'desc' });
      expect(results.map(r => r.name)).toEqual(['Cherry', 'Banana', 'Apple']);
    });

    it('applies limit', () => {
      expect(db.find('items', { limit: 2 })).toHaveLength(2);
    });

    it('applies offset', () => {
      const all = db.find('items', { sortBy: 'name' });
      const paged = db.find('items', { sortBy: 'name', offset: 1 });
      expect(paged[0].name).toBe(all[1].name);
    });

    it('throws for unregistered table', () => {
      expect(() => db.find('ghosts')).toThrow('not registered');
    });
  });

  // ── findById ───────────────────────────────
  describe('findById', () => {
    it('returns the correct record', async () => {
      const created = await db.create('items', { name: 'Mango' });
      const found = db.findById('items', created.id);
      expect(found.id).toBe(created.id);
    });

    it('returns null for unknown id', () => {
      expect(db.findById('items', 'nonexistent')).toBeNull();
    });
  });

  // ── findOne ────────────────────────────────
  describe('findOne', () => {
    it('returns first match', async () => {
      await db.create('items', { name: 'Rose', qty: 3 });
      const found = db.findOne('items', { name: 'Rose' });
      expect(found).not.toBeNull();
      expect(found.name).toBe('Rose');
    });

    it('returns null when no match', () => {
      expect(db.findOne('items', { name: 'Ghost' })).toBeNull();
    });
  });

  // ── count ──────────────────────────────────
  describe('count', () => {
    it('returns total count', async () => {
      await db.create('items', { name: 'X' });
      await db.create('items', { name: 'Y' });
      expect(db.count('items')).toBe(2);
    });

    it('returns filtered count', async () => {
      await db.create('items', { name: 'A', qty: 1 });
      await db.create('items', { name: 'B', qty: 1 });
      await db.create('items', { name: 'C', qty: 2 });
      expect(db.count('items', { qty: 1 })).toBe(2);
    });
  });

  // ── update ─────────────────────────────────
  describe('update', () => {
    it('updates specified fields and sets updatedAt', async () => {
      const record = await db.create('items', { name: 'Foo', qty: 1 });
      const updated = await db.update('items', record.id, { qty: 99 });
      expect(updated.qty).toBe(99);
      expect(updated.name).toBe('Foo');
      expect(updated.updatedAt).toBeDefined();
    });

    it('returns null for non-existent id', async () => {
      const result = await db.update('items', 'no-such-id', { name: 'X' });
      expect(result).toBeNull();
    });
  });

  // ── delete ─────────────────────────────────
  describe('delete', () => {
    it('deletes an existing record and returns true', async () => {
      const record = await db.create('items', { name: 'ToDelete' });
      const result = await db.delete('items', record.id);
      expect(result).toBe(true);
      expect(db.findById('items', record.id)).toBeNull();
    });

    it('returns false for unknown id', async () => {
      expect(await db.delete('items', 'nope')).toBe(false);
    });
  });

  // ── hooks ──────────────────────────────────
  describe('hooks', () => {
    it('calls beforeCreate and afterCreate hooks', async () => {
      const before = jest.fn();
      const after = jest.fn();
      db.addHook('items', 'beforeCreate', before);
      db.addHook('items', 'afterCreate', after);
      await db.create('items', { name: 'Hook Test' });
      expect(before).toHaveBeenCalledTimes(1);
      expect(after).toHaveBeenCalledTimes(1);
    });

    it('calls beforeDelete and afterDelete hooks', async () => {
      const before = jest.fn();
      const after = jest.fn();
      db.addHook('items', 'beforeDelete', before);
      db.addHook('items', 'afterDelete', after);
      const record = await db.create('items', { name: 'Hook Del' });
      await db.delete('items', record.id);
      expect(before).toHaveBeenCalledWith({ id: record.id });
      expect(after).toHaveBeenCalledWith({ id: record.id });
    });
  });
});
