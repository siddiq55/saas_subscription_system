# SaaS Subscription System 🚀

A production-ready subscription management backend built with Node.js, Express, PostgreSQL, and Stripe.

## Features

- JWT Authentication (Register, Login, Protected Routes)
- Stripe Checkout Integration (subscription payments)
- Webhook Handler (auto activate/cancel subscriptions)
- Feature Gating Middleware (plan-based access control)
- Three Subscription Plans (Free, Pro, Enterprise)
- Invoice tracking and billing history

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** PostgreSQL (Neon)
- **ORM:** Prisma
- **Payments:** Stripe
- **Auth:** JWT + bcryptjs

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login user |
| GET | /api/auth/me | Get current user |

### Billing
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/billing/plans | Get all plans |
| POST | /api/billing/checkout | Create Stripe checkout session |
| GET | /api/billing/subscription | Get user subscription |
| POST | /api/billing/cancel | Cancel subscription |

### Features
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/features/dashboard | Free plan feature |
| GET | /api/features/analytics | Pro plan feature |
| GET | /api/features/enterprise | Enterprise plan feature |

## Getting Started

### 1 — Clone the repo
```bash
git clone https://github.com/tumhara-username/saas-subscription-system
cd saas-subscription-system
```

### 2 — Install dependencies
```bash
npm install
```

### 3 — Setup environment variables
```bash
cp .env.example .env
```

Fill in your `.env`:
```env
DATABASE_URL=
DIRECT_URL=
JWT_SECRET=
JWT_REFRESH_SECRET=
STRIPE_SECRET_KEY=
STRIPE_PUBLISHABLE_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRO_PRICE_ID=
STRIPE_ENTERPRISE_PRICE_ID=
FRONTEND_URL=
PORT=3000
```

### 4 — Run migrations
```bash
npx prisma migrate dev
```

### 5 — Seed plans
```bash
npm run seed
```

### 6 — Start server
```bash
npm run dev
```

## Subscription Plans

| Feature | Free | Pro ($9/mo) | Enterprise ($29/mo) |
|---------|------|-------------|---------------------|
| Projects | 1 | 10 | Unlimited |
| API Calls/day | 100 | 10,000 | Unlimited |
| Team Members | 1 | 5 | Unlimited |
| Analytics | ❌ | ✅ | ✅ |
| Export Data | ❌ | ✅ | ✅ |

## How Webhooks Work

```
User pays → Stripe sends webhook → Server verifies signature
                                          ↓
                              Subscription activated in DB
                                          ↓
                              Invoice record created
```
