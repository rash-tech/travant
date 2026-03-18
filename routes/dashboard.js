const express = require('express');
const router = express.Router();
const Truck = require('../models/Truck');
const Booking = require('../models/Booking');
const Shipment = require('../models/Shipment');
const { requireAuth, requireOwner } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

// GET /dashboard
router.get('/dashboard', requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId;

    // Get owner's trucks
    const trucks = await Truck.find({ owner: userId }).sort({ createdAt: -1 });

    // Get pending booking requests for owner's trucks
    const requests = await Booking.find({ owner: userId, status: 'pending' })
      .populate('shipper', 'firstName lastName phone')
      .populate('truck', 'fromCity toCity')
      .populate('shipment')
      .sort({ createdAt: -1 });

    // Get accepted/active bookings
    const activeBookings = await Booking.find({ owner: userId, status: 'accepted' })
      .populate('shipper', 'firstName lastName phone')
      .populate('truck', 'fromCity toCity departsAt')
      .sort({ createdAt: -1 });

    // Get completed bookings
    const completedBookings = await Booking.find({ owner: userId, status: 'completed' })
      .populate('shipper', 'firstName lastName')
      .limit(5).sort({ updatedAt: -1 });

    // Stats
    const totalEarnings = completedBookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
    const totalTrips = completedBookings.length;

    res.render('dashboard', {
      title: 'Dashboard — Travant',
      trucks,
      requests,
      activeBookings,
      completedBookings,
      stats: {
        totalEarnings: `₹${totalEarnings.toLocaleString()}`,
        totalTrips,
        pendingRequests: requests.length,
        rating: trucks.length > 0 ? (trucks[0].avgRating || 'N/A') : 'N/A',
      },
      activePage: 'dashboard',
      success: req.flash('success'),
      error: req.flash('error'),
    });
  } catch (err) {
    console.error(err);
    res.redirect('/search');
  }
});

// GET /dashboard/add-truck
router.get('/dashboard/add-truck', requireAuth, (req, res) => {
  res.render('add-truck', {
    title: 'Add Your Truck — Travant',
    activePage: 'dashboard',
    errors: [], old: {},
    success: req.flash('success'),
    error: req.flash('error'),
  });
});

// POST /dashboard/add-truck
router.post('/dashboard/add-truck', requireAuth, [
  body('fromCity').trim().notEmpty().withMessage('From city is required'),
  body('toCity').trim().notEmpty().withMessage('To city is required'),
  body('departsAt').notEmpty().withMessage('Departure date/time is required'),
  body('capacityKg').isNumeric().withMessage('Capacity must be a number'),
  body('availableKg').isNumeric().withMessage('Available space must be a number'),
  body('pricePerKg').isNumeric().withMessage('Price per kg is required'),
  body('lengthFt').isNumeric().withMessage('Length is required'),
  body('widthFt').isNumeric().withMessage('Width is required'),
  body('heightFt').isNumeric().withMessage('Height is required'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.render('add-truck', {
      title: 'Add Your Truck — Travant',
      activePage: 'dashboard',
      errors: errors.array(), old: req.body,
      success: [], error: [],
    });
  }

  try {
    const stopsRaw = req.body.stops || '';
    const stops = stopsRaw.split(',').map(s => s.trim()).filter(Boolean);

    const cargoTypes = Array.isArray(req.body.cargoTypes) ? req.body.cargoTypes : (req.body.cargoTypes ? [req.body.cargoTypes] : []);

    await Truck.create({
      owner:       req.session.userId,
      fromCity:    req.body.fromCity.trim(),
      toCity:      req.body.toCity.trim(),
      stops,
      departsAt:   new Date(req.body.departsAt),
      truckNumber: req.body.truckNumber?.trim() || '',
      lengthFt:    Number(req.body.lengthFt),
      widthFt:     Number(req.body.widthFt),
      heightFt:    Number(req.body.heightFt),
      capacityKg:  Number(req.body.capacityKg),
      availableKg: Number(req.body.availableKg),
      pricePerKg:  Number(req.body.pricePerKg),
      cargoTypes,
      isRecurring: req.body.isRecurring === 'on',
    });

    req.flash('success', '🚚 Truck listed successfully! Shippers can now find you.');
    res.redirect('/dashboard');
  } catch (err) {
    console.error(err);
    res.render('add-truck', {
      title: 'Add Your Truck — Travant',
      activePage: 'dashboard',
      errors: [{ msg: 'Server error. Try again.' }], old: req.body,
      success: [], error: [],
    });
  }
});

// POST /dashboard/request/:id/accept
router.post('/dashboard/request/:id/accept', requireAuth, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('truck').populate('shipper');
    if (!booking || booking.owner.toString() !== req.session.userId.toString()) {
      req.flash('error', 'Request not found.');
      return res.redirect('/dashboard');
    }

    booking.status = 'accepted';

    // Calculate price
    if (booking.shipment) {
      const shipment = await require('../models/Shipment').findById(booking.shipment);
      if (shipment) {
        booking.totalPrice = shipment.weightKg * booking.truck.pricePerKg;
        // Reduce available space on truck
        await Truck.findByIdAndUpdate(booking.truck._id, {
          $inc: { availableKg: -shipment.weightKg }
        });
      }
    }

    await booking.save();
    req.flash('success', `✅ Booking accepted! ${booking.shipper.firstName} has been notified.`);
    res.redirect('/dashboard');
  } catch (err) {
    console.error(err);
    res.redirect('/dashboard');
  }
});

// POST /dashboard/request/:id/decline
router.post('/dashboard/request/:id/decline', requireAuth, async (req, res) => {
  try {
    await Booking.findByIdAndUpdate(req.params.id, { status: 'declined' });
    req.flash('success', 'Request declined.');
    res.redirect('/dashboard');
  } catch (err) {
    res.redirect('/dashboard');
  }
});

// POST /dashboard/truck/:id/delete
router.post('/dashboard/truck/:id/delete', requireAuth, async (req, res) => {
  try {
    await Truck.findOneAndDelete({ _id: req.params.id, owner: req.session.userId });
    req.flash('success', 'Truck listing removed.');
    res.redirect('/dashboard');
  } catch (err) {
    res.redirect('/dashboard');
  }
});

module.exports = router;
