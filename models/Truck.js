const mongoose = require('mongoose');

const truckSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  // Route
  fromCity:    { type: String, required: true, trim: true },
  toCity:      { type: String, required: true, trim: true },
  stops:       [{ type: String, trim: true }],
  departsAt:   { type: Date, required: true },
  isRecurring: { type: Boolean, default: false },

  // Truck specs
  truckNumber: { type: String, trim: true },
  lengthFt:    { type: Number, required: true },
  widthFt:     { type: Number, required: true },
  heightFt:    { type: Number, required: true },
  capacityKg:  { type: Number, required: true },
  availableKg: { type: Number, required: true },

  // Pricing
  pricePerKg:  { type: Number, required: true },

  // Cargo preferences
  cargoTypes:  [{ type: String }],

  // Status
  status: { type: String, enum: ['active', 'full', 'departed', 'cancelled'], default: 'active' },

  // Stats
  totalTrips:  { type: Number, default: 0 },
  avgRating:   { type: Number, default: 0 },
  totalRatings:{ type: Number, default: 0 },

  createdAt: { type: Date, default: Date.now },
});

// Virtual: dimensions string
truckSchema.virtual('dimensions').get(function () {
  return `${this.lengthFt} × ${this.widthFt} × ${this.heightFt} ft`;
});

// Index for searching
truckSchema.index({ fromCity: 1, toCity: 1, status: 1 });

module.exports = mongoose.model('Truck', truckSchema);
