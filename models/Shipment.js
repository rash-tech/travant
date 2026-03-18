const mongoose = require('mongoose');

const shipmentSchema = new mongoose.Schema({
  shipper: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  truck:   { type: mongoose.Schema.Types.ObjectId, ref: 'Truck' },

  // Route
  fromCity:    { type: String, required: true, trim: true },
  toCity:      { type: String, required: true, trim: true },
  fromAddress: { type: String, trim: true, default: '' },
  toAddress:   { type: String, trim: true, default: '' },
  pickupDate:  { type: Date, required: true },
  flexibility: { type: String, default: 'exact' },

  // Cargo
  cargoType: { type: String, required: true },
  weightKg:  { type: Number, required: true },
  lengthFt:  { type: Number },
  widthFt:   { type: Number },
  heightFt:  { type: Number },
  packages:  { type: Number, default: 1 },
  budgetPerKg: { type: Number, required: true },

  // Images (stored as filenames)
  images: [{ type: String }],

  // Notes
  notes:      { type: String, default: '' },
  contactPref:{ type: String, default: 'whatsapp' },

  // Status
  status: {
    type: String,
    enum: ['posted', 'matched', 'confirmed', 'in_transit', 'delivered', 'cancelled'],
    default: 'posted'
  },

  createdAt: { type: Date, default: Date.now },
});

shipmentSchema.index({ fromCity: 1, toCity: 1, status: 1 });

module.exports = mongoose.model('Shipment', shipmentSchema);
