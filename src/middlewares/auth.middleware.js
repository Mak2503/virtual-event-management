const JwtUtil = require('../utils/jwt');
const AppError = require('../utils/app-error');
const Database = require('../core/database');
const UserModel = require('../models/user.model');

class AuthMiddleware {
  constructor() {
    const db = Database.getInstance();
    this.userModel = new UserModel(db);
  }

  authenticate = (req, res, next) => {
    try {
      const authHeader = req.headers.authorization || '';
      const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

      if (!token) {
        throw new AppError('Authentication token missing', 401);
      }

      const decoded = JwtUtil.verify(token);
      const user = this.userModel.findById(decoded.sub);

      if (!user) {
        throw new AppError('User not found for this token', 401);
      }

      const { password, ...safeUser } = user;
      req.user = safeUser;
      next();
    } catch (error) {
      next(error.statusCode ? error : new AppError('Invalid or expired token', 401));
    }
  };

  authorize = (...roles) => {
    return (req, res, next) => {
      if (!req.user) {
        return next(new AppError('Unauthorized', 401));
      }

      if (!roles.includes(req.user.role)) {
        return next(new AppError('Forbidden', 403));
      }

      next();
    };
  };
}

module.exports = new AuthMiddleware();
