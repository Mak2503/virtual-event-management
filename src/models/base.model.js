class BaseModel {
  constructor(tableName, db) {
    this.tableName = tableName;
    this.db = db;
  }

  async create(data) {
    return this.db.create(this.tableName, data);
  }

  async update(id, data) {
    return this.db.update(this.tableName, id, data);
  }

  async delete(id) {
    return this.db.delete(this.tableName, id);
  }

  findAll(query = {}) {
    return this.db.find(this.tableName, query);
  }

  findById(id) {
    return this.db.findById(this.tableName, id);
  }

  findOne(where) {
    return this.db.findOne(this.tableName, where);
  }
}

module.exports = BaseModel;
