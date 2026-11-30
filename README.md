# DeskMate Backend

Express + MongoDB Atlas API for the DeskMate single-institution workspace reservation system.

## Requirements
- Node.js 18+
- MongoDB Atlas cluster

## Setup (macOS)
```bash
cd DeskMate_Backend
npm install
cp .env.example .env
```
Edit `.env` and set `MONGODB_URI` and a long random `JWT_SECRET`. Never share `.env` or commit it to GitHub.

## Run
```bash
npm run dev
```
Health check: `http://localhost:5000/api/health`

Seed the four sample spaces from the DeskMate frontend:
```bash
npm run seed
```

## API overview
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register student |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | Student/admin | Current account |
| GET | `/api/spaces` | Public | List/search active spaces |
| POST | `/api/spaces` | Admin | Create space |
| PATCH | `/api/spaces/:id` | Admin | Update space |
| POST | `/api/bookings` | Student/admin | Create reservation and receive QR image |
| GET | `/api/bookings/mine` | Student/admin | Own bookings |
| PATCH | `/api/bookings/:id/cancel` | Booking owner | Cancel reservation |
| GET | `/api/bookings/admin/all` | Admin | View all reservations |
| POST | `/api/bookings/check-in` | Admin | Verify and consume QR token |

Send protected requests with `Authorization: Bearer <token>`.

## Create an administrator
Public registration intentionally always creates a student account. Create the first administrator manually in MongoDB Atlas (or with a secure one-off script): set `role` to `admin` and store a bcrypt-hashed password. Do not expose public admin registration.

## Important implementation note
The API rejects overlapping active reservations for the same space. For production-grade simultaneous booking protection, use a transaction/locking strategy or a reservation-slot collection with unique indexes; a simple pre-check alone can still race under concurrent requests. Check-in date comparison currently uses server UTC and should be aligned to the institution timezone before deployment.
