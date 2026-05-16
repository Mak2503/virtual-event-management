const EventController = require('../../../src/controllers/event.controller');

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json   = jest.fn().mockReturnValue(res);
  return res;
};

const sampleEvent = { id: 'e-1', title: 'Test Event' };
const organizer   = { id: 'o-1', role: 'organizer' };

describe('EventController', () => {
  let controller;
  let eventService;

  beforeEach(() => {
    eventService = {
      getAllEvents:        jest.fn().mockReturnValue([sampleEvent]),
      getEventById:       jest.fn().mockReturnValue(sampleEvent),
      createEvent:        jest.fn().mockResolvedValue(sampleEvent),
      updateEvent:        jest.fn().mockResolvedValue(sampleEvent),
      deleteEvent:        jest.fn().mockResolvedValue(true),
      registerParticipant: jest.fn().mockResolvedValue(sampleEvent),
    };
    controller = new EventController({ eventService });
  });

  it('getAll() returns all events', async () => {
    const res = mockRes();
    await controller.getAll({ }, res);
    expect(eventService.getAllEvents).toHaveBeenCalledTimes(1);
    expect(res.status).toHaveBeenCalledWith(200);
  });

  it('getById() returns one event', async () => {
    const res = mockRes();
    await controller.getById({ params: { id: 'e-1' } }, res);
    expect(eventService.getEventById).toHaveBeenCalledWith('e-1');
  });

  it('create() returns 201 with created event', async () => {
    const res = mockRes();
    await controller.create({ body: { title: 'T' }, user: organizer }, res);
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ data: sampleEvent }));
  });

  it('update() returns updated event', async () => {
    const res = mockRes();
    await controller.update({ params: { id: 'e-1' }, body: { title: 'New' }, user: organizer }, res);
    expect(eventService.updateEvent).toHaveBeenCalledWith('e-1', { title: 'New' }, organizer);
  });

  it('delete() returns success message', async () => {
    const res = mockRes();
    await controller.delete({ params: { id: 'e-1' }, user: organizer }, res);
    expect(eventService.deleteEvent).toHaveBeenCalledWith('e-1', organizer);
    expect(res.status).toHaveBeenCalledWith(200);
  });

  it('registerParticipant() registers an attendee', async () => {
    const res = mockRes();
    const attendee = { id: 'att-1', role: 'attendee' };
    await controller.registerParticipant({ params: { id: 'e-1' }, user: attendee }, res);
    expect(eventService.registerParticipant).toHaveBeenCalledWith('e-1', attendee);
  });
});
