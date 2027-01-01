# Nepal Transit Smart

**One Platform for Smarter Travel in Nepal** — *Arrive Smarter*.

A smart public transport platform for Nepal supporting **Passenger**, **Driver**, **Operator**, and **Admin** roles, plus an **AI layer** (route recommendation, Smart ETA, Smart Journey Score, demand prediction, fraud flags, and travel assistant).

## Monorepo Structure

```text
nepal-transit-smart/
├── frontend/     # React 18 + TypeScript + Vite + Tailwind CSS (runs standalone with mock data)
├── backend/      # Node.js + Express + PostgreSQL (Neon) + Socket.IO scaffold
├── README.md
└── .gitignore
```

## Running the Frontend (No Backend Required)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

### Demo Accounts (OTP: `123456`)
Use the **Demo Role Switcher** on `/login` to prefill any role:
- **Passenger**: Sita Gurung (`+977 9812345678`) → `/app/home`
- **Driver**: Ramesh Shrestha (`+977 9841234567`) → `/driver/dashboard`
- **Operator**: Anita Tharu (`+977 9801122334`) → `/operator/dashboard`
- **Admin**: Kamal Adhikari (`+977 9800000001`) → `/admin/dashboard`

## Backend Implementation Plan

The `/backend` folder contains the complete architecture scaffold (every file has a one-line purpose comment). See [`backend/README.md`](backend/README.md) for the planned REST endpoints, Socket.IO events, and database schema.
