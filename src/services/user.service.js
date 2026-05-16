const AppError = require('../utils/app-error');

class UserService {
  constructor({ userModel }) {
    this.userModel = userModel;
  }

  getProfile(userId) {
    const user = this.userModel.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const { password, ...safeUser } = user;
    return safeUser;
  }
}

module.exports = UserService;
