jest.mock('../../../src/utils/email.service', () => ({
  sendEventRegistrationEmail: jest.fn().mockResolvedValue({ success: true }),
}));

const emailService = require('../../../src/utils/email.service');
const EventService = require('../../../src/services/event.service');

const organizer  = { id: 'org-1', role: 'organizer', email: 'org@test.com' };
const attendee   = { id: 'att-1', role: 'attendee',  email: 'att@test.com' };
const otherOrg   = { id: 'org-2', role: 'organizer', email: 'other@test.com' };

const sampleEvent = {
  id: 'evt-1', title: 'Conf', description: 'Desc',
  date: '2026-05-20', time: '10:00', organizerId: 'org-1', participants: [],
};

const makeEventModel = (overrides = {}) => ({
  findAll: jest.fn().mockReturnValue([sampleEvent]),
  findById: jest.fn().mockReturnValue(sampleEvent),
  create: jest.fn().mockResolvedValue(sampleEvent),
  update: jest.fn().mockResolvedValue(sampleEvent),
  delete: jest.fn().mockResolvedValue(true),
  ...overrides,
});

describe('EventService', () => {
  let service;
  let eventModel;

  beforeEach(() => {
    eventModel = makeEventModel();
    service = new EventService({ eventModel, userModel: {} });
  });

  // ── getAllEvents ───────────────────────────
  describe('getAllEvents()', () => {
    it('delegates to eventModel.findAll with sort params', () => {
      service.getAllEvents();
      expect(eventModel.findAll).toHaveBeenCalledWith({ sortBy: 'date', order: 'asc' });
    });
  });

  // ── getEventById ──────────────────────────
  describe('getEventById()', () => {
    it('returns the event when found', () => {
      expect(service.getEventById('evt-1')).toEqual(sampleEvent);
    });

    it('throws 404 when not found', () => {
      eventModel.findById.mockReturnValue(null);
      expect(() => service.getEventById('bad')).toThrow(expect.objectContaining({ statusCode: 404 }));
    });
  });

  // ── createEvent ───────────────────────────
  describe('createEvent()', () => {
    it('creates an event for an organizer', async () => {
      const result = await service.createEvent({ title: 'T', description: 'D', date: '2026-05-20', time: '10:00' }, organizer);
      expect(eventModel.create).toHaveBeenCalledTimes(1);
      expect(result).toEqual(sampleEvent);
    });

    it('throws 403 when attendee tries to create', async () => {
      await expect(service.createEvent({}, attendee))
        .rejects.toMatchObject({ statusCode: 403 });
    });
  });

  // ── updateEvent ───────────────────────────
  describe('updateEvent()', () => {
    it('updates event when organizer owns it', async () => {
      await service.updateEvent('evt-1', { title: 'New' }, organizer);
      expect(eventModel.update).toHaveBeenCalledWith('evt-1', { title: 'New' });
    });

    it('throws 403 when a different organizer tries to update', async () => {
      await expect(service.updateEvent('evt-1', {}, otherOrg))
        .rejects.toMatchObject({ statusCode: 403 });
    });

    it('throws 403 when attendee tries to update', async () => {
      await expect(service.updateEvent('evt-1', {}, attendee))
        .rejects.toMatchObject({ statusCode: 403 });
    });
  });

  // ── deleteEvent ───────────────────────────
  describe('deleteEvent()', () => {
    it('deletes event when organizer owns it', async () => {
      await service.deleteEvent('evt-1', organizer);
      expect(eventModel.delete).toHaveBeenCalledWith('evt-1');
    });

    it('throws 403 when a different organizer tries to delete', async () => {
      await expect(service.deleteEvent('evt-1', otherOrg))
        .rejects.toMatchObject({ statusCode: 403 });
    });
  });

  // ── registerParticipant ───────────────────
  describe('registerParticipant()', () => {
    it('adds attendee to participants and triggers email', async () => {
      await service.registerParticipant('evt-1', attendee);
      expect(eventModel.update).toHaveBeenCalledWith('evt-1', { participants: ['att-1'] });
      expect(emailService.sendEventRegistrationEmail).toHaveBeenCalledWith({
        to: attendee.email,
        eventTitle: sampleEvent.title,
      });
    });

    it('throws 403 when organizer tries to register', async () => {
      await expect(service.registerParticipant('evt-1', organizer))
        .rejects.toMatchObject({ statusCode: 403 });
    });

    it('throws 409 when already registered', async () => {
      eventModel.findById.mockReturnValue({ ...sampleEvent, participants: ['att-1'] });
      await expect(service.registerParticipant('evt-1', attendee))
        .rejects.toMatchObject({ statusCode: 409 });
    });
  });
});
