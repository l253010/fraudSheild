# FraudShield

FraudShield is a full-stack fraud-risk monitoring prototype. It provides authentication, transaction intake, explainable rule-based risk scoring, alerts, investigations, analytics, and an evidence-grounded assistant with a deterministic fallback.

## Stack
- Client: React, Vite, React Router, Axios, Recharts, Socket.IO Client
- Server: Node.js, Express, Mongoose, JWT, bcrypt, Zod, Socket.IO
- Database: MongoDB (local or MongoDB Atlas)

## Requirements
- Node.js 20+
- MongoDB local instance or MongoDB Atlas connection string

## Setup
1. Copy `server/.env.example` to `server/.env` and set `MONGODB_URI` and `JWT_SECRET`.
2. Copy `client/.env.example` to `client/.env`.
3. From the repository root run `npm install`.
4. Run `npm install --prefix server` and `npm install --prefix client`.
5. Run `npm run dev` from the root.
6. Open the Vite URL shown in the terminal (normally http://localhost:5173).

## Seed demo data
From `server/` run `npm run seed`. This creates a demo investigator and sample transactions.
Demo login: `demo@fraudshield.local` / `DemoPass123!`

## API
Base URL: `http://localhost:5000/api`
Health: `GET /health`
Auth: `/auth/register`, `/auth/login`, `/auth/me`
Transactions: `/transactions`
Alerts: `/alerts`
Investigations: `/investigations`
Dashboard: `/dashboard/stats`, `/dashboard/activity`
AI: `POST /ai/chat`

## Important prototype boundaries
- Risk scores are deterministic rule scores, not fraud probabilities.
- The AI assistant explains stored evidence; it does not calculate or change official risk scores.
- All seed records are synthetic.
- Before production use, add refresh-token rotation, stronger authorization policies, monitoring, rate-limit tuning, backups, and a formal security review.
