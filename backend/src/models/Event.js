const mongoose = require('mongoose');

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'];

const eventSchema = new mongoose.Schema(
  {
    eventCode: { type: String, required: true, unique: true, trim: true, uppercase: true },
    name: { type: String, required: true, trim: true },
    venue: { type: String, required: true, trim: true },
    category: { type: String, required: true, enum: CATEGORIES },
    dateTime: { type: Date, required: true },
    ticketPrice: { type: Number, required: true, min: 0 },
    seatsAvailable: { type: Number, required: true, min: 0 },
    description: { type: String, default: '', trim: true },
    imageUrl: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

eventSchema.index({ name: 'text', venue: 'text' });

eventSchema.methods.toPublic = function toPublic() {
  return {
    id: this._id.toString(),
    eventCode: this.eventCode,
    name: this.name,
    venue: this.venue,
    category: this.category,
    dateTime: this.dateTime.toISOString(),
    ticketPrice: this.ticketPrice,
    seatsAvailable: this.seatsAvailable,
    description: this.description,
    imageUrl: this.imageUrl,
  };
};

eventSchema.statics.CATEGORIES = CATEGORIES;

module.exports = mongoose.model('Event', eventSchema);
