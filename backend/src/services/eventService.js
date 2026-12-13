const Event = require('../models/Event');
const HttpError = require('../utils/httpError');

const CATEGORIES = Event.CATEGORIES;

const assertEventPayload = (payload, { partial = false } = {}) => {
  const required = ['eventCode', 'name', 'venue', 'category', 'dateTime', 'ticketPrice', 'seatsAvailable'];
  if (!partial) {
    required.forEach((field) => {
      if (payload[field] === undefined || payload[field] === null || payload[field] === '') {
        throw new HttpError(400, `${field} is required.`);
      }
    });
  }

  if (payload.category && !CATEGORIES.includes(payload.category)) {
    throw new HttpError(400, `Category must be one of: ${CATEGORIES.join(', ')}.`);
  }

  if (payload.ticketPrice !== undefined && (Number.isNaN(Number(payload.ticketPrice)) || Number(payload.ticketPrice) < 0)) {
    throw new HttpError(400, 'Ticket price must be a number of at least 0.');
  }

  if (
    payload.seatsAvailable !== undefined &&
    (!Number.isInteger(Number(payload.seatsAvailable)) || Number(payload.seatsAvailable) < 0)
  ) {
    throw new HttpError(400, 'Seats available must be a whole number of at least 0.');
  }

  if (payload.dateTime && Number.isNaN(new Date(payload.dateTime).getTime())) {
    throw new HttpError(400, 'A valid date and time is required.');
  }
};

const duplicateCodeError = async (eventCode, excludeId) => {
  const query = { eventCode: eventCode.toUpperCase().trim() };
  if (excludeId) {
    query._id = { $ne: excludeId };
  }
  const existing = await Event.findOne(query);
  if (existing) {
    throw new HttpError(409, 'Event code already exists.');
  }
};

const createEvent = async (payload) => {
  assertEventPayload(payload);
  await duplicateCodeError(payload.eventCode);
  const event = await Event.create({
    eventCode: payload.eventCode.toUpperCase().trim(),
    name: payload.name.trim(),
    venue: payload.venue.trim(),
    category: payload.category,
    dateTime: new Date(payload.dateTime),
    ticketPrice: Number(payload.ticketPrice),
    seatsAvailable: Number(payload.seatsAvailable),
    description: payload.description || '',
    imageUrl: payload.imageUrl || '',
  });
  return event.toPublic();
};

const listUpcoming = async () => {
  const events = await Event.find({ dateTime: { $gt: new Date() } }).sort({ dateTime: 1 });
  return events.map((event) => event.toPublic());
};

const searchEvents = async (query) => {
  const filter = { dateTime: { $gt: new Date() } };

  if (query.name) {
    filter.name = { $regex: query.name, $options: 'i' };
  }
  if (query.venue) {
    filter.venue = { $regex: query.venue, $options: 'i' };
  }
  if (query.category) {
    filter.category = query.category;
  }
  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    filter.ticketPrice = {};
    if (query.minPrice !== undefined) {
      filter.ticketPrice.$gte = Number(query.minPrice);
    }
    if (query.maxPrice !== undefined) {
      filter.ticketPrice.$lte = Number(query.maxPrice);
    }
  }
  if (query.dateFrom || query.dateTo) {
    filter.dateTime = {};
    if (query.dateFrom) {
      filter.dateTime.$gte = new Date(query.dateFrom);
    } else {
      filter.dateTime.$gt = new Date();
    }
    if (query.dateTo) {
      filter.dateTime.$lte = new Date(query.dateTo);
    }
  }

  const events = await Event.find(filter).sort({ dateTime: 1 });
  return events.map((event) => event.toPublic());
};

const updateEvent = async (id, payload) => {
  assertEventPayload(payload, { partial: true });
  const event = await Event.findById(id);
  if (!event) {
    throw new HttpError(404, 'Event not found.');
  }
  if (payload.eventCode) {
    await duplicateCodeError(payload.eventCode, event._id);
    event.eventCode = payload.eventCode.toUpperCase().trim();
  }
  ['name', 'venue', 'category', 'description', 'imageUrl'].forEach((field) => {
    if (payload[field] !== undefined) {
      event[field] = typeof payload[field] === 'string' ? payload[field].trim() : payload[field];
    }
  });
  if (payload.dateTime !== undefined) {
    event.dateTime = new Date(payload.dateTime);
  }
  if (payload.ticketPrice !== undefined) {
    event.ticketPrice = Number(payload.ticketPrice);
  }
  if (payload.seatsAvailable !== undefined) {
    event.seatsAvailable = Number(payload.seatsAvailable);
  }
  await event.save();
  return event.toPublic();
};

const deleteEvent = async (id) => {
  const event = await Event.findByIdAndDelete(id);
  if (!event) {
    throw new HttpError(404, 'Event not found.');
  }
  return { message: 'Event deleted.' };
};

const addSeats = async (id, seats) => {
  if (!Number.isInteger(Number(seats)) || Number(seats) < 1) {
    throw new HttpError(400, 'Seats to add must be a whole number of at least 1.');
  }
  const event = await Event.findByIdAndUpdate(
    id,
    { $inc: { seatsAvailable: Number(seats) } },
    { new: true }
  );
  if (!event) {
    throw new HttpError(404, 'Event not found.');
  }
  return event.toPublic();
};

const getById = async (id) => {
  const event = await Event.findById(id);
  if (!event) {
    throw new HttpError(404, 'Event not found.');
  }
  return event;
};

module.exports = {
  createEvent,
  listUpcoming,
  searchEvents,
  updateEvent,
  deleteEvent,
  addSeats,
  getById,
};
