const ApiResponse = require("../utils/api-response");

class EventController {
  constructor({ eventService }) {
    this.eventService = eventService;
  }

  getAll = async (req, res) => {
    const events = this.eventService.getAllEvents();
    return ApiResponse.success(res, events, "Events fetched successfully");
  };

  getById = async (req, res) => {
    const event = this.eventService.getEventById(req.params.id);
    return ApiResponse.success(res, event, "Event fetched successfully");
  };

  create = async (req, res) => {
    const event = await this.eventService.createEvent(req.body, req.user);
    return ApiResponse.success(res, event, "Event created successfully", 201);
  };

  update = async (req, res) => {
    const event = await this.eventService.updateEvent(
      req.params.id,
      req.body,
      req.user,
    );
    return ApiResponse.success(res, event, "Event updated successfully");
  };

  delete = async (req, res) => {
    await this.eventService.deleteEvent(req.params.id, req.user);
    return ApiResponse.success(res, null, "Event deleted successfully");
  };

  registerParticipant = async (req, res) => {
    const event = await this.eventService.registerParticipant(
      req.params.id,
      req.user,
    );
    return ApiResponse.success(res, event, "Registered for event successfully");
  };
}

module.exports = EventController;
