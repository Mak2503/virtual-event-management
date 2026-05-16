const express = require('express');
const authRoutes = require('./auth.routes');
const eventRoutes = require('./event.routes');
const userRoutes = require('./user.routes');

const router = express.Router();

router.use(authRoutes);
router.use(userRoutes);
router.use(eventRoutes);

module.exports = router;
