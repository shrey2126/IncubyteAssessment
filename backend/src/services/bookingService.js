const mongoose = require('mongoose');
const Event = require('../models/Event');
const Booking = require('../models/Booking');
const HttpError = require('../utils/httpError');

const assertTicketCount = (tickets) => {
  if (!Number.isInteger(tickets) || tickets < 1) {
    throw new HttpError(400, 'Ticket count must be a whole number of at least 1.');
  }
};

const bookTickets = async (eventId, userId, tickets) => {
  assertTicketCount(tickets);

  const event = await Event.findById(eventId);
  if (!event) {
    throw new HttpError(404, 'Event not found.');
  }
  if (event.dateTime.getTime() <= Date.now()) {
    throw new HttpError(400, 'This event has already started and cannot be booked.');
  }
  if (event.seatsAvailable < tickets) {
    throw new HttpError(400, 'Not enough seats available for this request.');
  }

  const updated = await Event.findOneAndUpdate(
    {
      _id: eventId,
      seatsAvailable: { $gte: tickets },
      dateTime: { $gt: new Date() },
    },
    { $inc: { seatsAvailable: -tickets } },
    { new: true }
  );

  if (!updated) {
    throw new HttpError(400, 'Not enough seats available for this request.');
  }

  const booking = await Booking.create({
    user: userId,
    event: eventId,
    tickets,
    totalPrice: updated.ticketPrice * tickets,
    bookedAt: new Date(),
    status: 'confirmed',
  });

  return booking.toPublic();
};

const listMine = async (userId) => {
  const bookings = await Booking.find({ user: userId }).populate('event').sort({ bookedAt: -1 });
  return bookings.map((booking) => booking.toPublic());
};

const cancelBooking = async (bookingId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(bookingId)) {
    throw new HttpError(404, 'Booking not found.');
  }

  const booking = await Booking.findById(bookingId).populate('event');
  if (!booking) {
    throw new HttpError(404, 'Booking not found.');
  }
  if (booking.user.toString() !== userId.toString()) {
    throw new HttpError(403, 'You can only cancel your own bookings.');
  }
  if (booking.status === 'cancelled') {
    throw new HttpError(400, 'This booking has already been cancelled.');
  }
  if (booking.event.dateTime.getTime() <= Date.now()) {
    throw new HttpError(400, 'A booking cannot be cancelled after the event has started.');
  }

  booking.status = 'cancelled';
  await booking.save();
  await Event.findByIdAndUpdate(booking.event._id, { $inc: { seatsAvailable: booking.tickets } });
  return booking.toPublic();
};

module.exports = { bookTickets, listMine, cancelBooking };
