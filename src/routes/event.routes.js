const express = require('express');
const asyncHandler = require('../utils/async-handler');
const authMiddleware = require('../middlewares/auth.middleware');
const container = require('../container');

const router = express.Router();
const eventController = container.getEventController();

router.get('/events', asyncHandler(eventController.getAll));
router.get('/events/:id', asyncHandler(eventController.getById));
router.post('/events', authMiddleware.authenticate, authMiddleware.authorize('organizer'), asyncHandler(eventController.create));
router.put('/events/:id', authMiddleware.authenticate, authMiddleware.authorize('organizer'), asyncHandler(eventController.update));
router.delete('/events/:id', authMiddleware.authenticate, authMiddleware.authorize('organizer'), asyncHandler(eventController.delete));
router.post('/events/:id/register', authMiddleware.authenticate, authMiddleware.authorize('attendee'), asyncHandler(eventController.registerParticipant));

module.exports = router;
