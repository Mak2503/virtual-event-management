const BaseModel = require('./base.model');

class UserModel extends BaseModel {
  constructor(db) {
    super('users', db);
  }

  findByEmail(email) {
    return this.findOne({ email });
  }
}

module.exports = UserModel;
