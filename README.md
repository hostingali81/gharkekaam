# Home Solution

Multi-service Home & Lifestyle Platform monorepo.

Phases
- Phase 1: Android (User + Provider), Core Backend
- Phase 2: Web, Wallet/Rewards, Chat, Ratings
- Phase 3: iOS, Referrals, WhatsApp API
- Phase 4: Dynamic Pricing, Analytics

Directories
- apps/mobile-user (Flutter)
- apps/mobile-provider (Flutter)
- apps/web (Next.js)
- services/api (Node.js + Express)
- infra/supabase (SQL schema, RLS)
- docs (OpenAPI/Swagger)
- .github/workflows (CI)

Quick Start
1) Copy `.env.example` to `.env` and fill values
2) Create database on Supabase and run `infra/supabase/schema.sql`
3) Backend: `cd services/api && npm install && npm run dev`

Tech
- Backend: Node, Express, JWT, Swagger
- DB: Supabase (PostgreSQL + Realtime)
- Push: FCM, Email: SendGrid, SMS/OTP: Twilio/MSG91
- Payments: Razorpay/Stripe
- Maps: Google Maps

Security
- HTTPS, JWT
- Supabase RLS
- Rate limit APIs

CI/CD
- GitHub Actions + Supabase CLI

