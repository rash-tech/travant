const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  shipment: { type: mongoose.Schema.Types.ObjectId, ref: 'Shipment', required: true },
  truck:    { type: mongoose.Schema.Types.ObjectId, ref: 'Truck',    required: true },
  shipper:  { type: mongoose.Schema.Types.ObjectId, ref: 'User',     required: true },
  owner:    { type: mongoose.Schema.Types.ObjectId, ref: 'User',     required: true },

  message:  { type: String, default: '' },

  status: {
    type: String,
    enum: ['pending', 'accepted', 'declined', 'completed', 'cancelled'],
    default: 'pending'
  },

  // Rating after completion
  shipperRating: { type: Number, min: 1, max: 5 },
  ownerRating:   { type: Number, min: 1, max: 5 },
  shipperReview: { type: String },
  ownerReview:   { type: String },

  totalPrice: { type: Number },

  createdAt:  { type: Date, default: Date.now },
  updatedAt:  { type: Date, default: Date.now },
});

bookingSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Booking', bookingSchema);
