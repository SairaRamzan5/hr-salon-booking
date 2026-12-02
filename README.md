# Lumière Salon – MERN Booking App

A full-stack salon services booking app.

- **MongoDB + Mongoose** – users, services, bookings
- **Express** – REST API with JWT auth and role-based access
- **React (Vite)** – customer booking flow and admin dashboard
- **Node.js**

## Features

**Customers**
- Register / login (JWT)
- Browse services, filter by category
- Pick a date and see live available time slots (based on service duration)
- Book, view and cancel their own appointments

**Admin**
- View all bookings, filter by date/status, change status (pending → confirmed → completed / cancelled)
- Add, edit and remove services

**Booking rules (server-side)**
- Salon hours and slot size are configurable (default 10:00–20:00, 30-min steps)
- A slot is only offered if the service fits before closing time
- Overlap check: no more than `STAFF_COUNT` bookings may run at the same time
- No bookings in the past; cancelled bookings free the slot

## Project structure

```
salon-booking/
├── server/
│   ├── config/        db.js, salon.js (hours / staff settings)
│   ├── models/        User, Service, Booking
│   ├── middleware/    auth.js (protect, adminOnly)
│   ├── controllers/   auth, service, booking
│   ├── routes/
│   ├── seed.js        sample services + demo users
│   └── server.js
└── client/
    └── src/
        ├── context/   AuthContext
        ├── components/ Navbar, ProtectedRoute
        └── pages/     Home, Services, Book, MyBookings, Login, Register, Admin
```

## Setup

Requires Node 18+ and a running MongoDB (local, or a free MongoDB Atlas cluster).

### 1. Server

```bash
cd server
cp .env.example .env      # then edit MONGO_URI and JWT_SECRET
npm install
npm run seed              # loads sample services + demo accounts
npm run dev               # http://localhost:5000
```

### 2. Client

```bash
cd client
npm install
npm run dev               # http://localhost:5173
```

The Vite dev server proxies `/api` to `http://localhost:5000`.

### Demo accounts (after `npm run seed`)

| Role     | Email               | Password      |
|----------|---------------------|---------------|
| Admin    | admin@salon.com     | admin123      |
| Customer | customer@salon.com  | customer123   |

> Change these (or delete the seed users) before deploying anywhere public.
> `npm run seed` **wipes** users, services and bookings.

## API overview

| Method | Endpoint                          | Access   | Description                     |
|--------|-----------------------------------|----------|---------------------------------|
| POST   | `/api/auth/register`              | public   | Create customer account         |
| POST   | `/api/auth/login`                 | public   | Login, returns JWT              |
| GET    | `/api/auth/me`                    | user     | Current user                    |
| GET    | `/api/services`                   | public   | List services (`?category=`)    |
| GET    | `/api/services/:id`               | public   | Single service                  |
| POST   | `/api/services`                   | admin    | Create service                  |
| PUT    | `/api/services/:id`               | admin    | Update service                  |
| DELETE | `/api/services/:id`               | admin    | Deactivate service              |
| GET    | `/api/bookings/availability`      | public   | `?serviceId=&date=YYYY-MM-DD`   |
| POST   | `/api/bookings`                   | user     | Create booking                  |
| GET    | `/api/bookings/mine`              | user     | My bookings                     |
| PATCH  | `/api/bookings/:id/cancel`        | user/admin | Cancel booking                |
| GET    | `/api/bookings`                   | admin    | All bookings (`?date=&status=`) |
| PATCH  | `/api/bookings/:id/status`        | admin    | Set booking status              |

## Ideas for next steps

- Email/SMS confirmations (Nodemailer / Twilio)
- Per-stylist scheduling and staff profiles
- Online payments (Stripe / JazzCash / Easypaisa)
- Service images and reviews
- Rate limiting and input validation (e.g. `express-rate-limit`, `zod`)
