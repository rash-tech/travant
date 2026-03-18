// Require login
exports.requireAuth = (req, res, next) => {
  if (!req.session.userId) {
    req.session.returnTo = req.originalUrl;
    return res.redirect('/login');
  }
  next();
};

// Require truck owner role
exports.requireOwner = (req, res, next) => {
  if (!req.session.userId) return res.redirect('/login');
  if (req.session.userRole !== 'owner') {
    req.flash('error', 'This page is for truck owners only.');
    return res.redirect('/search');
  }
  next();
};

// Already logged in → redirect away from login/signup
exports.redirectIfAuth = (req, res, next) => {
  if (req.session.userId) return res.redirect('/search');
  next();
};
