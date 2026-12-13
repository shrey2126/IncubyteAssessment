const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    tickets: { type: Number, required: true, min: 1 },
    totalPrice: { type: Number, required: true, min: 0 },
    bookedAt: { type: Date, default: Date.now },
    status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' },
  },
  { timestamps: true }
);

bookingSchema.methods.toPublic = function toPublic() {
  let event = this.event;
  if (event && typeof event.toPublic === 'function') {
    event = event.toPublic();
  } else if (event && event._id) {
    event = event._id.toString();
  } else if (event) {
    event = event.toString();
  }

  const userId = this.user && this.user._id ? this.user._id.toString() : this.user.toString();

  return {
    id: this._id.toString(),
    user: userId,
    event,
    tickets: this.tickets,
    totalPrice: this.totalPrice,
    bookedAt: this.bookedAt.toISOString(),
    status: this.status,
  };
};

module.exports = mongoose.model('Booking', bookingSchema);
