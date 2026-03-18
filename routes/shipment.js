const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Shipment = require('../models/Shipment');
const { requireAuth } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

// Multer config — save images to public/uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../public/uploads');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${Math.round(Math.random()*1e9)}${path.extname(file.originalname)}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only images allowed'));
  }
});

// ── STEP 1 ──
router.get('/ship', requireAuth, (req, res) => {
  res.render('ship/step1', {
    title: 'Post Shipment — Step 1 — Travant',
    activePage: 'ship', errors: [], old: req.session.shipment || {},
  });
});

router.post('/ship/step1', requireAuth, [
  body('fromCity').trim().notEmpty().withMessage('Pickup city is required'),
  body('toCity').trim().notEmpty().withMessage('Delivery city is required'),
  body('pickupDate').notEmpty().withMessage('Pickup date is required'),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.render('ship/step1', {
      title: 'Post Shipment — Step 1 — Travant',
      activePage: 'ship', errors: errors.array(), old: req.body,
    });
  }
  req.session.shipment = { ...req.session.shipment, ...req.body };
  res.redirect('/ship/step2');
});

// ── STEP 2 ──
router.get('/ship/step2', requireAuth, (req, res) => {
  if (!req.session.shipment?.fromCity) return res.redirect('/ship');
  res.render('ship/step2', {
    title: 'Post Shipment — Step 2 — Travant',
    activePage: 'ship', errors: [], old: req.session.shipment || {},
  });
});

router.post('/ship/step2', requireAuth, [
  body('weightKg').isNumeric({ min: 1 }).withMessage('Weight is required'),
  body('budgetPerKg').isNumeric({ min: 0.1 }).withMessage('Budget per kg is required'),
  body('cargoType').notEmpty().withMessage('Please select a cargo type'),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.render('ship/step2', {
      title: 'Post Shipment — Step 2 — Travant',
      activePage: 'ship', errors: errors.array(), old: { ...req.session.shipment, ...req.body },
    });
  }
  req.session.shipment = { ...req.session.shipment, ...req.body };
  res.redirect('/ship/step3');
});

// ── STEP 3 ──
router.get('/ship/step3', requireAuth, (req, res) => {
  if (!req.session.shipment?.weightKg) return res.redirect('/ship/step2');
  res.render('ship/step3', {
    title: 'Post Shipment — Step 3 — Travant',
    activePage: 'ship', errors: [], old: req.session.shipment || {},
  });
});

router.post('/ship/step3', requireAuth, upload.array('images', 6), (req, res) => {
  const imageFiles = req.files ? req.files.map(f => f.filename) : [];
  const existingImages = req.session.shipment?.images || [];
  req.session.shipment = {
    ...req.session.shipment,
    notes: req.body.notes || '',
    contactPref: req.body.contactPref || 'whatsapp',
    images: [...existingImages, ...imageFiles],
  };
  res.redirect('/ship/review');
});

// ── REVIEW ──
router.get('/ship/review', requireAuth, (req, res) => {
  if (!req.session.shipment?.fromCity) return res.redirect('/ship');
  res.render('ship/review', {
    title: 'Review Shipment — Travant',
    activePage: 'ship', data: req.session.shipment,
  });
});

// ── SUBMIT ──
router.post('/ship/submit', requireAuth, async (req, res) => {
  try {
    const d = req.session.shipment;
    if (!d?.fromCity) return res.redirect('/ship');

    const shipment = await Shipment.create({
      shipper:    req.session.userId,
      fromCity:   d.fromCity,
      toCity:     d.toCity,
      fromAddress:d.fromAddress || '',
      toAddress:  d.toAddress   || '',
      pickupDate: new Date(d.pickupDate),
      flexibility:d.flexibility || 'exact',
      cargoType:  d.cargoType,
      weightKg:   Number(d.weightKg),
      lengthFt:   Number(d.lengthFt) || 0,
      widthFt:    Number(d.widthFt)  || 0,
      heightFt:   Number(d.heightFt) || 0,
      packages:   Number(d.packages) || 1,
      budgetPerKg:Number(d.budgetPerKg),
      images:     d.images || [],
      notes:      d.notes  || '',
      contactPref:d.contactPref || 'whatsapp',
    });

    req.session.shipment = null;
    res.render('ship/success', {
      title: 'Shipment Posted! — Travant',
      activePage: 'ship',
      shipment,
    });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to post shipment. Try again.');
    res.redirect('/ship/review');
  }
});

// ── MY SHIPMENTS ──
router.get('/my-shipments', requireAuth, async (req, res) => {
  try {
    const shipments = await Shipment.find({ shipper: req.session.userId }).sort({ createdAt: -1 });
    res.render('my-shipments', {
      title: 'My Shipments — Travant',
      activePage: 'ship',
      shipments,
      success: req.flash('success'),
      error: req.flash('error'),
    });
  } catch (err) {
    res.redirect('/search');
  }
});

// DELETE shipment
router.post('/shipment/:id/delete', requireAuth, async (req, res) => {
  try {
    await Shipment.findOneAndDelete({ _id: req.params.id, shipper: req.session.userId });
    req.flash('success', 'Shipment removed.');
    res.redirect('/my-shipments');
  } catch (err) {
    res.redirect('/my-shipments');
  }
});

module.exports = router;
