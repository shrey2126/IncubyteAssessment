const bookingService = require('../services/bookingService');
const asyncHandler = require('../utils/asyncHandler');

const mine = asyncHandler(async (req, res) => {
  const bookings = await bookingService.listMine(req.user._id);
  res.status(200).json({ bookings });
});

const cancel = asyncHandler(async (req, res) => {
  const booking = await bookingService.cancelBooking(req.params.id, req.user._id);
  res.status(200).json({ booking });
});

module.exports = { mine, cancel };
