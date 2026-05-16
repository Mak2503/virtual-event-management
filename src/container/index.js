const Database = require('../core/database');
const UserModel = require('../models/user.model');
const EventModel = require('../models/event.model');
const AuthService = require('../services/auth.service');
const UserService = require('../services/user.service');
const EventService = require('../services/event.service');
const AuthController = require('../controllers/auth.controller');
const UserController = require('../controllers/user.controller');
const EventController = require('../controllers/event.controller');

class Container {
  constructor() {
    this.db = Database.getInstance();

    this.userModel = new UserModel(this.db);
    this.eventModel = new EventModel(this.db);

    this.authService = new AuthService({ userModel: this.userModel });
    this.userService = new UserService({ userModel: this.userModel });
    this.eventService = new EventService({
      eventModel: this.eventModel,
      userModel: this.userModel,
    });

    this.authController = new AuthController({ authService: this.authService });
    this.userController = new UserController({ userService: this.userService });
    this.eventController = new EventController({ eventService: this.eventService });
  }

  getAuthController() {
    return this.authController;
  }

  getUserController() {
    return this.userController;
  }

  getEventController() {
    return this.eventController;
  }
}

module.exports = new Container();
