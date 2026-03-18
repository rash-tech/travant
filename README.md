# 🚚 Travant v2.0 — Full Stack App

> Truck + Ayudante · Node.js + Express + MongoDB + EJS

---

## ⚡ Quick Start (3 steps)

### Step 1 — Install MongoDB (free, local)
Download from: https://www.mongodb.com/try/download/community
Install it and it runs automatically in the background.

### Step 2 — Install dependencies
Open this folder in VS Code terminal and run:
```bash
npm install
```

### Step 3 — Start the app
```bash
npm start
```
Open browser → **http://localhost:3000**

For auto-reload during development:
```bash
npm run dev
```

---

## 📁 Project Structure

```
travant-full/
├── server.js              # Express app entry point
├── .env                   # Environment variables
├── package.json
│
├── config/
│   └── db.js              # MongoDB connection
│
├── models/                # MongoDB schemas (Mongoose)
│   ├── User.js            # Users (shippers + owners)
│   ├── Truck.js           # Truck listings
│   ├── Shipment.js        # Shipment requests
│   └── Booking.js         # Booking requests between users
│
├── routes/                # Express route handlers
│   ├── auth.js            # /login /signup /logout
│   ├── search.js          # /search /truck/:id
│   ├── dashboard.js       # /dashboard /dashboard/add-truck
│   └── shipment.js        # /ship /my-shipments
│
├── middleware/
│   └── auth.js            # requireAuth, requireOwner, redirectIfAuth
│
├── views/                 # EJS templates
│   ├── partials/
│   │   ├── header.ejs     # Nav + <head>
│   │   ├── footer.ejs     # Footer + scripts
│   │   └── steps.ejs      # Ship wizard progress
│   ├── login.ejs          # Login + Signup
│   ├── search.ejs         # Search results
│   ├── truck-detail.ejs   # Truck page + contact form
│   ├── dashboard.ejs      # Owner dashboard
│   ├── add-truck.ejs      # Add truck listing form
│   ├── my-shipments.ejs   # Shipper's shipments
│   ├── 404.ejs
│   └── ship/
│       ├── step1.ejs → step2.ejs → step3.ejs → review.ejs → success.ejs
│
└── public/
    ├── css/main.css
    ├── js/main.js
    └── uploads/           # Created automatically for image uploads
```

---

## 🔗 All Routes

| Method | URL | Description |
|--------|-----|-------------|
| GET | `/` | Redirects based on login |
| GET | `/login` | Sign in page |
| POST | `/login` | Process login |
| GET | `/signup` | Sign up page |
| POST | `/signup` | Create account |
| GET | `/logout` | Destroy session |
| GET | `/search` | Search trucks (with ?from=&to=&weight=) |
| GET | `/truck/:id` | Truck detail page |
| POST | `/truck/:id/contact` | Send booking request |
| GET | `/dashboard` | Owner dashboard |
| GET | `/dashboard/add-truck` | Add truck form |
| POST | `/dashboard/add-truck` | Save truck listing |
| POST | `/dashboard/request/:id/accept` | Accept booking |
| POST | `/dashboard/request/:id/decline` | Decline booking |
| POST | `/dashboard/truck/:id/delete` | Remove truck listing |
| GET | `/ship` | Post shipment — Step 1 |
| POST | `/ship/step1` | Save step 1 |
| GET | `/ship/step2` | Step 2 |
| POST | `/ship/step2` | Save step 2 |
| GET | `/ship/step3` | Step 3 (image upload) |
| POST | `/ship/step3` | Save step 3 |
| GET | `/ship/review` | Review before posting |
| POST | `/ship/submit` | Save to DB + success |
| GET | `/my-shipments` | View all my shipments |
| POST | `/shipment/:id/delete` | Delete shipment |

---

## 🛠 Tech Stack

| Layer | Tech |
|-------|------|
| Server | Node.js + Express |
| Database | MongoDB + Mongoose |
| Templates | EJS |
| Auth | bcryptjs + express-session |
| Sessions stored in | MongoDB (connect-mongo) |
| File uploads | Multer |
| Validation | express-validator |
| Flash messages | connect-flash |

---

## 🔮 To Make Production-Ready

- [ ] Add Razorpay for payments
- [ ] Add Twilio/MSG91 for WhatsApp notifications  
- [ ] Upload images to Cloudinary (not local disk)
- [ ] Add email verification
- [ ] Deploy to Railway / Render / VPS
- [ ] Add Google Maps route preview
