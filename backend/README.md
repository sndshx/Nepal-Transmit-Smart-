# Nepal Transit Smart — Backend Plan (Scaffold Only)

Planned stack: **Node.js + Express.js + PostgreSQL (Neon) + Socket.IO + JWT**.

## Planned REST Endpoints (`/api`)

- **Auth (`/api/auth`)**: `POST /send-otp`, `POST /login`, `POST /register`, `POST /verify-otp`, `POST /forgot-password`, `GET /me`
- **Users (`/api/users`)**: `GET /`, `GET /:id`, `PATCH /:id`, `PATCH /:id/status`
- **Routes (`/api/routes`)**: `GET /`, `GET /:id`, `POST /`, `PATCH /:id`, `DELETE /:id`
- **Stops (`/api/stops`)**: `GET /`, `GET /nearby?lat=&lng=`, `GET /:id`
- **Vehicles (`/api/vehicles`)**: `GET /`, `GET /:id`, `POST /`, `PATCH /:id`, `DELETE /:id`, `PATCH /:id/load`, `PATCH /:id/assign-driver`
- **Drivers (`/api/drivers`)**: `GET /`, `GET /:id`, `POST /`, `PATCH /:id`, `DELETE /:id`, `GET /:id/documents`, `POST /:id/shift`
- **Operators (`/api/operators`)**: `GET /stats`, `GET /maintenance`, `POST /maintenance`, `GET /expenses`, `POST /expenses`, `GET /roster`, `POST /roster`
- **Trips (`/api/trips`)**: `GET /search`, `GET /`, `GET /:id`, `POST /`, `PATCH /:id`, `POST /:id/start`, `POST /:id/end`, `PATCH /:id/seats`
- **Bookings (`/api/bookings`)**: `GET /`, `GET /:id`, `POST /`, `POST /:id/cancel`, `POST /:id/rate`
- **Tickets (`/api/tickets`)**: `GET /:id`, `POST /:id/board`
- **Wallet (`/api/wallet`)**: `GET /`, `POST /topup`, `POST /pass`, `POST /redeem`, `GET /transactions`
- **Payments (`/api/payments`)**: `POST /esewa/initiate`, `POST /esewa/verify`, `POST /khalti/initiate`, `POST /khalti/verify`
- **Notifications (`/api/notifications`)**: `GET /`, `PATCH /:id/read`, `POST /read-all`, `DELETE /:id`
- **Complaints (`/api/complaints`)**: `GET /`, `GET /:id`, `POST /`, `PATCH /:id/status`
- **SOS (`/api/sos`)**: `GET /`, `POST /`, `PATCH /:id/assign`, `PATCH /:id/resolve`
- **Announcements (`/api/announcements`)**: `GET /`, `POST /`, `DELETE /:id`
- **Analytics (`/api/analytics`)**: `GET /admin`, `GET /operator`, `GET /reports/:type`
- **AI (`/api/ai`)**: `GET /recommend`, `GET /traffic`, `GET /alternatives`, `POST /assistant`, `GET /demand`, `GET /insights`, `GET /fraud`
- **Admin (`/api/admin`)**: `GET /verifications`, `POST /verifications/:id/approve`, `POST /verifications/:id/reject`, `GET /permissions`, `PATCH /permissions`, `GET /fare-policy`, `PUT /fare-policy`, `GET /audit-logs`

## Planned Socket.IO Events

- `vehicle:location` — Driver broadcasts `{ vehicleId, lat, lng, heading, speed, load }` to passengers, operators, and admins
- `eta:update` — Server emits `{ vehicleId, routeId, etaMin, delayMin }`
- `seat:update` — Broadcasts `{ tripId, seatsTaken }` on driver update or booking
- `sos:alert` — Real-time emergency alert to admin and operator rooms
- `announcement` — Admin broadcast to target audience rooms
- `booking:confirmed` — Confirmation event to passenger
