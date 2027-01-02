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
