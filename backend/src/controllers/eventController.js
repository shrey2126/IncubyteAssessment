const eventService = require('../services/eventService');
const bookingService = require('../services/bookingService');
const asyncHandler = require('../utils/asyncHandler');

const create = asyncHandler(async (req, res) => {
  const event = await eventService.createEvent(req.body);
  res.status(201).json({ event });
});

const list = asyncHandler(async (req, res) => {
  const events = await eventService.listUpcoming();
  res.status(200).json({ events });
});

const search = asyncHandler(async (req, res) => {
  const events = await eventService.searchEvents(req.query);
  res.status(200).json({ events });
});

const update = asyncHandler(async (req, res) => {
  const event = await eventService.updateEvent(req.params.id, req.body);
  res.status(200).json({ event });
});

const remove = asyncHandler(async (req, res) => {
  const result = await eventService.deleteEvent(req.params.id);
  res.status(200).json(result);
});

const book = asyncHandler(async (req, res) => {
  const booking = await bookingService.bookTickets(req.params.id, req.user._id, req.body.tickets);
  res.status(201).json({ booking });
});

const addSeats = asyncHandler(async (req, res) => {
  const event = await eventService.addSeats(req.params.id, req.body.seats);
  res.status(200).json({ event });
});

module.exports = { create, list, search, update, remove, book, addSeats };
