# Home Solution API Endpoints

Base URL: `http://localhost:4000`

## Authentication
- `POST /api/auth/login` - User login/signup (body: `{phone, name?}`)
- `POST /api/auth/provider/login` - Provider login/signup (body: `{phone, name?, skills?, city_id?}`)

## Cities
- `GET /api/cities` - List active cities
- `POST /api/cities` - Create city (body: `{name}`)

## Services
- `GET /api/services?category=` - List services (filter by category)
- `GET /api/services/:id` - Get service details
- `POST /api/services` - Create service (body: `{category, sub_service, base_price, travel_charge, min_radius_km, max_radius_km}`)

## Providers
- `GET /api/providers?city_id=&skill=&kyc_status=` - List providers with filters
- `GET /api/providers/:id` - Get provider details
- `POST /api/providers` - Register provider (body: `{name, phone, email?, skills, city_id, radius_km?}`)
- `POST /api/providers/:id/location` - Update live location (body: `{lat, long}`) [Auth required]

## Users
- `GET /api/users/me` - Get current user [Auth required]
- `GET /api/users/:id` - Get user profile [Auth required]
- `PUT /api/users/:id` - Update profile (body: `{name, email}`) [Auth required]
- `GET /api/users/:id/addresses` - List user addresses [Auth required]
- `POST /api/users/:id/addresses` - Add address (body: `{city_id, label?, address_line?, lat, long}`) [Auth required]

## Bookings
- `POST /api/bookings` - Create booking (body: `{user_id, service_id, address_id?, city_id?, user_quote?, scheduled_at?}`) [Auth required]
- `GET /api/bookings?user_id=&provider_id=&status=` - List bookings [Auth required]
- `GET /api/bookings/:id` - Get booking details [Auth required]
- `POST /api/bookings/:id/quote` - Provider submits quote (body: `{provider_id, provider_quote, base_amount?, travel_charge?, rental_charge?}`) [Auth required]
- `POST /api/bookings/:id/status` - Update status (body: `{status, agreed_amount?, total_amount?}`) [Auth required]
  - Valid statuses: `pending`, `quoted`, `confirmed`, `in_progress`, `completed`, `cancelled`

## Wallet
- `GET /api/wallet/balance?user_id=` - Get wallet balance [Auth required]
- `GET /api/wallet/transactions?user_id=` - Get transaction history [Auth required]
- `POST /api/wallet/transactions` - Add transaction (body: `{user_id, amount, type, booking_id?}`) [Auth required]
  - Valid types: `cashback`, `payment`, `refund`, `adjustment`

## Rewards
- `GET /api/rewards?user_id=` - Get reward points balance [Auth required]
- `GET /api/rewards/transactions?user_id=` - Get reward transaction history [Auth required]
- `POST /api/rewards/earn` - Earn points (body: `{user_id, points, booking_id?, expiry?}`) [Auth required]
- `POST /api/rewards/redeem` - Redeem points (body: `{user_id, points, booking_id?}`) [Auth required]

## Ratings
- `POST /api/ratings/:bookingId` - Create rating (body: `{score, text?, photo?}`) [Auth required]
  - Score: 1-5
- `GET /api/ratings?provider_id=&booking_id=` - List ratings [Auth required]

## Chats
- `GET /api/chats/:bookingId` - Get chat messages [Auth required]
- `POST /api/chats/:bookingId` - Send message (body: `{sender_id, sender_role, message}`) [Auth required]
  - Valid roles: `user`, `provider`, `admin`

## Training
- `GET /api/training/modules` - List training modules [Auth required]
- `GET /api/training/history?provider_id=` - Get training history [Auth required]
- `POST /api/training/submit` - Submit module completion (body: `{provider_id, module, score?}`) [Auth required]

## Discounts
- `POST /api/discounts/apply` - Apply discount code (body: `{code, amount}`)
- `POST /api/discounts` - Create discount (body: `{code, type, value, max_uses?, expiry?}`)
  - Valid types: `percent`, `fixed`
- `GET /api/discounts` - List all discounts

## Admin
- `GET /api/admin/stats` - Get dashboard statistics
- `POST /api/admin/cities/:id/toggle` - Toggle city active status
- `POST /api/admin/services/:id/toggle` - Toggle service active status
- `POST /api/admin/providers/:id/kyc` - Update KYC status (body: `{status}`)
  - Valid statuses: `pending`, `verified`, `rejected`
- `GET /api/admin/bookings?status=&from_date=&to_date=` - List all bookings with filters

## Health & Docs
- `GET /health` - Health check
- `GET /api/docs` - Swagger API documentation

## Notes
- All endpoints marked `[Auth required]` need `Authorization: Bearer <token>` header
- Tokens are obtained from login endpoints
- All POST/PUT requests require `Content-Type: application/json`
