# Local Service Connector MVP

Android-first MVP for a **local service marketplace** with:
- Customer booking + online payment
- Auto technician matching by service radius
- Instant commission deduction
- Transparent technician wallet credits
- Admin commission + operational dashboard

## Project structure

- `mobile/` – React Native (Expo) MVP app UI flows for customer/provider/admin
- `backend/` – Node + Express API with core marketplace logic

## Core flow implemented

1. Customer logs in (OTP UI placeholder in mobile app).
2. Customer picks category + location + estimated price.
3. Backend finds nearest available technician within service radius.
4. Payment captured online (gateway placeholder: Razorpay/Stripe/Paytm abstraction).
5. Platform commission is deducted instantly.
6. Net amount is credited to technician wallet.
7. Live tracking is enabled during active job and disabled at completion.

## Backend APIs (MVP)

- `POST /admin/commission`
  - Set commission rule `{ type: "fixed"|"percentage", value: number }`
- `POST /customer/bookings`
  - Creates job, auto-assigns nearest tech, and performs payment split logic
- `POST /provider/jobs/:jobId/complete`
  - Marks job complete and stops tracking
- `GET /provider/:technicianId/wallet`
  - Shows gross/commission/net per job and current wallet balance
- `GET /admin/dashboard`
  - Revenue, commission, active jobs, payout logs

## Run backend

```bash
cd backend
npm install
npm test
npm start
```

## Run mobile app (Android-first)

```bash
cd mobile
npm install
npm start
```

Then press `a` in Expo CLI to run on Android emulator/device.

## Notes for production hardening

- Replace OTP placeholders with Firebase Auth / SMS provider
- Add real payment webhooks + reconciliation
- Add secure JWT + role-based authorization
- Move in-memory DB to PostgreSQL
- Use websocket/location stream for live map tracking
- Add payout scheduler (T+1/T+2) with ledger entries
