const express = require('express');
const asyncHandler = require('../utils/async-handler');
const container = require('../container');

const router = express.Router();
const authController = container.getAuthController();

router.post('/register', asyncHandler(authController.register));
router.post('/login', asyncHandler(authController.login));

module.exports = router;
