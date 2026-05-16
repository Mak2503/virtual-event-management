const express = require('express');
const asyncHandler = require('../utils/async-handler');
const authMiddleware = require('../middlewares/auth.middleware');
const container = require('../container');

const router = express.Router();
const userController = container.getUserController();

router.get('/profile', authMiddleware.authenticate, asyncHandler(userController.profile));

module.exports = router;
