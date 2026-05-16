const bcrypt = require('bcrypt');
const JwtUtil = require('../utils/jwt');
const AppError = require('../utils/app-error');

class AuthService {
  constructor({ userModel }) {
    this.userModel = userModel;
  }

  async register(payload) {
    const { name, email, password, role } = payload;

    const existingUser = this.userModel.findByEmail(email);
    if (existingUser) {
      throw new AppError('Email already registered', 409);
    }

    const hashedPassword = await bcrypt.hash(
      password,
      Number(process.env.BCRYPT_SALT_ROUNDS || 10)
    );

    const user = await this.userModel.create({
      name,
      email,
      password: hashedPassword,
      role,
    });

    const token = JwtUtil.sign({ sub: user.id, role: user.role, email: user.email });

    return {
      user: this.sanitizeUser(user),
      token,
    };
  }

  async login(payload) {
    const { email, password } = payload;

    const user = this.userModel.findByEmail(email.toLowerCase());
    if (!user) {
      throw new AppError('Invalid credentials', 401);
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new AppError('Invalid credentials', 401);
    }

    const token = JwtUtil.sign({ sub: user.id, role: user.role, email: user.email });

    return {
      user: this.sanitizeUser(user),
      token,
    };
  }

  sanitizeUser(user) {
    const { password, ...safeUser } = user;
    return safeUser;
  }
}

module.exports = AuthService;
