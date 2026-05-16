const ApiResponse = require("../utils/api-response");

class UserController {
  constructor({ userService }) {
    this.userService = userService;
  }

  profile = async (req, res) => {
    const profile = this.userService.getProfile(req.user.id);
    return ApiResponse.success(res, profile, "Profile fetched successfully");
  };
}

module.exports = UserController;
