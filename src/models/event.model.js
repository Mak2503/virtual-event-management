const BaseModel = require('./base.model');

class EventModel extends BaseModel {
  constructor(db) {
    super('events', db);
  }

  findByOrganizerId(organizerId) {
    return this.findAll({ where: { organizerId } });
  }
}

module.exports = EventModel;
