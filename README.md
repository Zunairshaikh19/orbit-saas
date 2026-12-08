# Orbit: Full Stack SaaS Starter

A SaaS admin app with authentication, role based access, a revenue analytics dashboard, customer management and subscription billing. Built with **React, TypeScript, Vite, Recharts** on the front end and a **Node.js + Express** REST API with **JWT auth** and **Zod** validation.

**Live demo:** https://zunairshaikh19.github.io/orbit-saas/

Demo logins (password `demo1234`): `admin@demo.com` (full access) and `member@demo.com` (read only).

## Screenshots

| Login | Dashboard |
| --- | --- |
| ![Login](screenshots/01-login.png) | ![Dashboard](screenshots/02-dashboard.png) |

| Customers | Billing |
| --- | --- |
| ![Customers](screenshots/03-customers.png) | ![Billing](screenshots/05-billing.png) |

| Dark mode | Mobile |
| --- | --- |
| ![Dark mode](screenshots/06-dark-mode.png) | ![Mobile](screenshots/07-mobile.png) |

## Features

- Sign up and sign in with validation and error states
- Role based access: admins create, edit and delete customers, members are read only
- Dashboard with revenue, active customers, trials and churn plus area, donut and bar charts
- Customers table with search, plan filter, pagination and add/edit/delete modal
- Billing page with Free, Pro and Business plans and an upgrade flow (checkout is simulated)
- Settings page, dark mode, fully responsive layout

## How it works

The client has one data layer (`client/src/lib/api.ts`) with two backends:

1. **Demo mode (default).** Data is seeded and stored in `localStorage`, so the live demo runs on static hosting with no server.
2. **API mode.** Set `VITE_API_URL` and the same screens call the Express API in `server/` with a JWT.

The API (`server/src/index.js`) has `/api/auth/signup`, `/api/auth/login`, `/api/customers` (CRUD, admin only for writes), `/api/billing/plan` and `/api/metrics`. It uses an in-memory store so it runs with zero setup. Swap the arrays for MongoDB or Supabase for production, and replace the simulated billing call with Stripe Checkout.

## Run locally

```bash
# API (http://localhost:4000)
cd server && npm install && npm start

# Client (http://localhost:5173)
cd client && npm install
cp .env.example .env     # remove VITE_API_URL to use demo mode
npm run dev
```

## Tech stack

React 18, TypeScript, Vite, React Router, Recharts, Node.js, Express, JWT, bcrypt, Zod.

## Author

Zunair Imran, full stack developer (React, Node.js, TypeScript, MongoDB, Supabase). Available on [Fiverr](https://www.fiverr.com/flutterwizpro).
