const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { redirectIfAuth } = require('../middleware/auth');

// GET /login
router.get('/login', redirectIfAuth, (req, res) => {
  res.render('login', { title: 'Sign In — Travant', mode: 'login', errors: [], old: {} });
});

// GET /signup
router.get('/signup', redirectIfAuth, (req, res) => {
  res.render('login', { title: 'Sign Up — Travant', mode: 'signup', errors: [], old: {} });
});

// POST /login
router.post('/login', [
  body('phone').trim().notEmpty().withMessage('Phone number is required'),
  body('password').notEmpty().withMessage('Password is required'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.render('login', { title: 'Sign In — Travant', mode: 'login', errors: errors.array(), old: req.body });
  }

  try {
    const user = await User.findOne({ phone: req.body.phone.trim() });
    if (!user || !(await user.comparePassword(req.body.password))) {
      return res.render('login', {
        title: 'Sign In — Travant', mode: 'login',
        errors: [{ msg: 'Invalid phone number or password' }], old: req.body
      });
    }

    req.session.userId   = user._id;
    req.session.userName = user.fullName;
    req.session.userRole = user.role;
    req.session.userInitial = user.initial;

    const returnTo = req.session.returnTo || (user.role === 'owner' ? '/dashboard' : '/search');
    delete req.session.returnTo;
    res.redirect(returnTo);

  } catch (err) {
    console.error(err);
    res.render('login', { title: 'Sign In — Travant', mode: 'login', errors: [{ msg: 'Server error. Try again.' }], old: req.body });
  }
});

// POST /signup
router.post('/signup', [
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('phone').trim().notEmpty().withMessage('Phone number is required')
    .isLength({ min: 10 }).withMessage('Enter a valid phone number'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').isIn(['shipper', 'owner']).withMessage('Invalid role'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.render('login', { title: 'Sign Up — Travant', mode: 'signup', errors: errors.array(), old: req.body });
  }

  try {
    const existing = await User.findOne({ phone: req.body.phone.trim() });
    if (existing) {
      return res.render('login', {
        title: 'Sign Up — Travant', mode: 'signup',
        errors: [{ msg: 'Phone number already registered. Please sign in.' }], old: req.body
      });
    }

    const user = await User.create({
      firstName: req.body.firstName.trim(),
      lastName:  req.body.lastName?.trim() || '',
      phone:     req.body.phone.trim(),
      email:     req.body.email?.trim() || '',
      password:  req.body.password,
      role:      req.body.role,
    });

    req.session.userId   = user._id;
    req.session.userName = user.fullName;
    req.session.userRole = user.role;
    req.session.userInitial = user.initial;

    req.flash('success', `Welcome to Travant, ${user.firstName}! 🎉`);
    res.redirect(user.role === 'owner' ? '/dashboard' : '/search');

  } catch (err) {
    console.error(err);
    res.render('login', { title: 'Sign Up — Travant', mode: 'signup', errors: [{ msg: 'Server error. Try again.' }], old: req.body });
  }
});

// GET /logout
router.get('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/login'));
});

module.exports = router;
