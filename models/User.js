const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  firstName:  { type: String, required: true, trim: true },
  lastName:   { type: String, trim: true, default: '' },
  phone:      { type: String, required: true, unique: true, trim: true },
  email:      { type: String, trim: true, lowercase: true, default: '' },
  password:   { type: String, required: true },
  role:       { type: String, enum: ['shipper', 'owner'], default: 'shipper' },
  avatar:     { type: String, default: '' },
  isVerified: { type: Boolean, default: false },
  createdAt:  { type: Date, default: Date.now },
});

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Compare password
userSchema.methods.comparePassword = async function (plain) {
  return bcrypt.compare(plain, this.password);
};

// Virtual full name
userSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`.trim();
});

// Virtual initial
userSchema.virtual('initial').get(function () {
  return this.firstName.charAt(0).toUpperCase();
});

module.exports = mongoose.model('User', userSchema);
