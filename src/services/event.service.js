const AppError = require('../utils/app-error');
const emailService = require('../utils/email.service');

class EventService {
  constructor({ eventModel, userModel }) {
    this.eventModel = eventModel;
    this.userModel = userModel;
  }

  getAllEvents() {
    return this.eventModel.findAll({ sortBy: 'date', order: 'asc' });
  }

  getEventById(eventId) {
    const event = this.eventModel.findById(eventId);
    if (!event) {
      throw new AppError('Event not found', 404);
    }
    return event;
  }

  async createEvent(payload, currentUser) {
    if (currentUser.role !== 'organizer') {
      throw new AppError('Only organizers can create events', 403);
    }

    return this.eventModel.create({
      ...payload,
      organizerId: currentUser.id,
      participants: [],
    });
  }

  async updateEvent(eventId, payload, currentUser) {
    const existingEvent = this.getEventById(eventId);

    if (currentUser.role !== 'organizer') {
      throw new AppError('Only organizers can update events', 403);
    }

    if (existingEvent.organizerId !== currentUser.id) {
      throw new AppError('You can only update your own events', 403);
    }

    const updated = await this.eventModel.update(eventId, payload);
    return updated;
  }

  async deleteEvent(eventId, currentUser) {
    const existingEvent = this.getEventById(eventId);

    if (currentUser.role !== 'organizer') {
      throw new AppError('Only organizers can delete events', 403);
    }

    if (existingEvent.organizerId !== currentUser.id) {
      throw new AppError('You can only delete your own events', 403);
    }

    await this.eventModel.delete(eventId);
    return true;
  }

  async registerParticipant(eventId, currentUser) {
    if (currentUser.role !== 'attendee') {
      throw new AppError('Only attendees can register for events', 403);
    }

    const event = this.getEventById(eventId);

    if (event.participants.includes(currentUser.id)) {
      throw new AppError('You are already registered for this event', 409);
    }

    const updatedParticipants = [...event.participants, currentUser.id];
    const updatedEvent = await this.eventModel.update(eventId, {
      participants: updatedParticipants,
    });

    await emailService.sendEventRegistrationEmail({
      to: currentUser.email,
      eventTitle: event.title,
    });

    return updatedEvent;
  }
}

module.exports = EventService;
