const { v4: uuidv4 } = require('uuid');

class Database {
  static #instance = null;
  #tables = new Map();
  #schemas = new Map();
  #hooks = new Map();

  constructor() {
    if (Database.#instance) {
      throw new Error('Database instance already exists. Use Database.getInstance() instead.');
    }
    console.log('[DB] In-memory database initialized.');
  }

  static getInstance() {
    if (!Database.#instance) {
      Database.#instance = new Database();
    }
    return Database.#instance;
  }

  // Only for testing purposes to reset the singleton instance
  static resetInstance() {
    Database.#instance = null;
  }

  registerTable(tableName, schema = {}) {
    if (this.#tables.has(tableName)) {
      throw new Error(`Table "${tableName}" is already registered.`);
    }
    this.#tables.set(tableName, new Map());
    this.#schemas.set(tableName, schema);
  }

  addHook(tableName, event, fn) {
    const key = `${tableName}:${event}`;
    if (!this.#hooks.has(key)) this.#hooks.set(key, []);
    this.#hooks.get(key).push(fn);
  }

  async #runHooks(tableName, event, data) {
    const key = `${tableName}:${event}`;
    for (const fn of this.#hooks.get(key) ?? []) {
      await fn(data);
    }
  }

  #getTable(tableName) {
    const table = this.#tables.get(tableName);
    if (!table) {
      throw new Error(`Table "${tableName}" is not registered.`);
    }
    return table;
  }

  #validate(tableName, data, partial = false) {
    const schema = this.#schemas.get(tableName);
    if (!schema || Object.keys(schema).length === 0) return { ...data };

    const result = { ...data };

    for (const [field, rules] of Object.entries(schema)) {
      const value = result[field];
      const defined = value !== undefined && value !== null;

      if (!defined && rules.default !== undefined) {
        result[field] = typeof rules.default === 'function' ? rules.default() : rules.default;
      }

      if (!partial && rules.required && result[field] === undefined) {
        throw new Error(`Validation error on ${tableName}.${field}: \`${field}\` is required.`);
      }

      if (result[field] !== undefined && rules.type && rules.type !== 'any') {
        const actual = Array.isArray(result[field]) ? 'array' : typeof result[field];
        if (actual !== rules.type) {
          throw new Error(`Validation error on ${tableName}.${field}: expected ${rules.type}, got ${actual}.`);
        }
      }

      if (result[field] !== undefined && typeof rules.validate === 'function') {
        const outcome = rules.validate(result[field]);
        if (outcome !== true) {
          throw new Error(`Validation error on ${tableName}.${field}: ${outcome}`);
        }
      }
    }

    return result;
  }

  find(tableName, { where, sortBy, order = 'asc', limit, offset = 0 } = {}) {
    const table = this.#getTable(tableName);
    let results = [...table.values()];

    if (where) {
      results = results.filter((record) =>
        Object.entries(where).every(([key, value]) => record[key] === value)
      );
    }

    if (sortBy) {
      results.sort((a, b) => {
        if (a[sortBy] < b[sortBy]) return order === 'asc' ? -1 : 1;
        if (a[sortBy] > b[sortBy]) return order === 'asc' ? 1 : -1;
        return 0;
      });
    }

    if (offset) results = results.slice(offset);
    if (limit != null) results = results.slice(0, limit);

    return results.map((item) => ({ ...item }));
  }

  findById(tableName, id) {
    const table = this.#getTable(tableName);
    const record = table.get(id);
    return record ? { ...record } : null;
  }

  findOne(tableName, where) {
    return this.find(tableName, { where, limit: 1 })[0] ?? null;
  }

  count(tableName, where) {
    return this.find(tableName, { where }).length;
  }

  async create(tableName, data) {
    const table = this.#getTable(tableName);
    const validated = this.#validate(tableName, data);

    await this.#runHooks(tableName, 'beforeCreate', validated);

    const record = {
      id: uuidv4(),
      ...validated,
      createdAt: new Date().toISOString(),
      updatedAt: null,
    };

    table.set(record.id, record);
    await this.#runHooks(tableName, 'afterCreate', record);
    return { ...record };
  }

  async update(tableName, id, updateData) {
    const table = this.#getTable(tableName);
    const existing = table.get(id);
    if (!existing) return null;

    const validated = this.#validate(tableName, updateData, true);
    await this.#runHooks(tableName, 'beforeUpdate', { id, ...validated });

    const updated = {
      ...existing,
      ...validated,
      updatedAt: new Date().toISOString(),
    };

    table.set(id, updated);
    await this.#runHooks(tableName, 'afterUpdate', updated);
    return { ...updated };
  }

  async delete(tableName, id) {
    const table = this.#getTable(tableName);
    if (!table.has(id)) return false;

    await this.#runHooks(tableName, 'beforeDelete', { id });
    table.delete(id);
    await this.#runHooks(tableName, 'afterDelete', { id });
    return true;
  }
}

module.exports = Database;
