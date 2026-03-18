const express = require('express');
const router = express.Router();
const Truck = require('../models/Truck');
const Booking = require('../models/Booking');
const { requireAuth } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

// GET /search
router.get('/search', requireAuth, async (req, res) => {
  try {
    const { from, to, weight, date } = req.query;

    const query = { status: 'active' };
    if (from) query.fromCity = { $regex: from, $options: 'i' };
    if (to)   query.toCity   = { $regex: to,   $options: 'i' };
    if (weight) query.availableKg = { $gte: Number(weight) };

    const trucks = await Truck.find(query)
      .populate('owner', 'firstName lastName phone')
      .sort({ createdAt: -1 });

    res.render('search', {
      title: 'Find Trucks — Travant',
      trucks,
      query: { from: from || '', to: to || '', weight: weight || '', date: date || '' },
      count: trucks.length,
      activePage: 'search',
    });
  } catch (err) {
    console.error(err);
    res.render('search', { title: 'Find Trucks — Travant', trucks: [], query: {}, count: 0, activePage: 'search' });
  }
});

// GET /truck/:id
router.get('/truck/:id', requireAuth, async (req, res) => {
  try {
    const truck = await Truck.findById(req.params.id).populate('owner', 'firstName lastName phone createdAt');
    if (!truck) { req.flash('error', 'Truck not found.'); return res.redirect('/search'); }

    res.render('truck-detail', {
      title: `${truck.owner.firstName}'s Truck — Travant`,
      truck,
      activePage: 'search',
      success: req.flash('success'),
      error: req.flash('error'),
    });
  } catch (err) {
    console.error(err);
    res.redirect('/search');
  }
});

// POST /truck/:id/contact  — create booking request
router.post('/truck/:id/contact', requireAuth, [
  body('message').trim().notEmpty().withMessage('Please write a message to the owner'),
], async (req, res) => {
  try {
    const truck = await Truck.findById(req.params.id).populate('owner');
    if (!truck) return res.redirect('/search');

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.render('truck-detail', {
        title: `${truck.owner.firstName}'s Truck — Travant`,
        truck, activePage: 'search',
        success: [],
        error: [errors.array()[0].msg],
      });
    }

    // Check if already requested
    const existing = await Booking.findOne({
      truck: truck._id,
      shipper: req.session.userId,
      status: { $in: ['pending', 'accepted'] }
    });
    if (existing) {
      req.flash('error', 'You already have an active request for this truck.');
      return res.redirect(`/truck/${truck._id}`);
    }

    await Booking.create({
      truck:    truck._id,
      shipper:  req.session.userId,
      owner:    truck.owner._id,
      shipment: null,
      message:  req.body.message,
      status:   'pending',
    });

    req.flash('success', `Request sent to ${truck.owner.firstName}! They will contact you on WhatsApp/phone.`);
    res.redirect(`/truck/${truck._id}`);

  } catch (err) {
    console.error(err);
    res.redirect('/search');
  }
});

module.exports = router;
