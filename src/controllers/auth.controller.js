const ApiResponse = require('../utils/api-response');

class AuthController {
  constructor({ authService }) {
    this.authService = authService;
  }

  register = async (req, res) => {
    const result = await this.authService.register(req.body);
    return ApiResponse.success(res, result, 'User registered successfully', 201);
  };

  login = async (req, res) => {
    const result = await this.authService.login(req.body);
    return ApiResponse.success(res, result, 'Login successful', 200);
  };
}

module.exports = AuthController;
