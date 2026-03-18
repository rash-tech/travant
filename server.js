require('dotenv').config();
const express      = require('express');
const session      = require('express-session');
const MongoStore   = require('connect-mongo');
const bodyParser   = require('body-parser');
const flash        = require('connect-flash');
const methodOverride = require('method-override');
const path         = require('path');
const connectDB    = require('./config/db');

const app  = express();
const PORT = process.env.PORT || 3000;

// Connect to MongoDB
connectDB();

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Body parsing
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// Method override (for DELETE/PUT from forms)
app.use(methodOverride('_method'));

// Sessions stored in MongoDB
app.use(session({
  secret: process.env.SESSION_SECRET || 'travant-secret',
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: process.env.MONGODB_URI }),
  cookie: { maxAge: 1000 * 60 * 60 * 24 * 7 }, // 7 days
}));

// Flash messages
app.use(flash());

// Global template variables
app.use((req, res, next) => {
  res.locals.user = req.session.userId ? {
    id:      req.session.userId,
    name:    req.session.userName,
    role:    req.session.userRole,
    initial: req.session.userInitial,
  } : null;
  res.locals.flashSuccess = req.flash('success');
  res.locals.flashError   = req.flash('error');
  next();
});

// Routes
app.get('/', (req, res) => res.redirect(req.session.userId ? '/search' : '/login'));

app.use('/', require('./routes/auth'));
app.use('/', require('./routes/search'));
app.use('/', require('./routes/dashboard'));
app.use('/', require('./routes/shipment'));

// 404
app.use((req, res) => res.status(404).render('404', { title: '404 — Travant' }));

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render('404', { title: 'Error — Travant' });
});

app.listen(PORT, () => {
  console.log(`\n🚚 Travant running → http://localhost:${PORT}`);
  console.log(`📦 Environment: ${process.env.NODE_ENV || 'development'}\n`);
});
