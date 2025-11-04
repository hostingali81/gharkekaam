# Home Solution Web App

Modern Next.js 14 web application for the Home Solution platform.

## 🚀 Features

### User Features
- ✅ User Login/Signup
- ✅ Browse Services by Category
- ✅ Service Detail & Booking
- ✅ User Dashboard
- ✅ View Bookings
- ✅ Wallet Balance
- ✅ Reward Points

### Provider Features
- ✅ Provider Login
- ✅ Provider Dashboard
- ✅ View Bookings
- ✅ KYC Status
- ✅ Revenue Tracking
- ✅ Rating Display

## 📂 Pages

### Public Pages
- `/` - Homepage (Hero, Services, Cities, Testimonials)
- `/about` - About Us (Mission, Vision, Stats, Story)
- `/contact` - Contact Us (Form, Info, Business Hours)
- `/login` - User Login
- `/signup` - User Signup
- `/services` - Services Listing (with search & filters)
- `/services/[id]` - Service Detail & Booking

### User Pages
- `/dashboard` - User Dashboard
- `/profile` - User Profile & Settings
- `/bookings/[id]` - Booking Detail View

### Provider Pages
- `/provider/login` - Provider Login
- `/provider/register` - Provider Registration
- `/provider/dashboard` - Provider Dashboard

### Error Pages
- `/not-found` - 404 Page

## 🛠️ Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Icons:** Lucide React
- **HTTP Client:** Axios
- **State:** React Hooks

## 🔧 Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment:**
   ```bash
   # .env.local
   NEXT_PUBLIC_API_URL=http://localhost:4000
   ```

3. **Run development server:**
   ```bash
   npm run dev
   ```

4. **Open browser:**
   ```
   http://localhost:3000
   ```

## 📁 Project Structure

```
app/
├── layout.tsx              # Root layout
├── page.tsx                # Homepage
├── globals.css             # Global styles
├── login/
│   └── page.tsx           # User login
├── signup/
│   └── page.tsx           # User signup
├── services/
│   ├── page.tsx           # Services listing
│   └── [id]/
│       └── page.tsx       # Service detail & booking
├── dashboard/
│   └── page.tsx           # User dashboard
└── provider/
    ├── login/
    │   └── page.tsx       # Provider login
    └── dashboard/
        └── page.tsx       # Provider dashboard

lib/
└── api.ts                 # API integration utilities
```

## 🔌 API Integration

All API calls are centralized in `lib/api.ts`:

```typescript
import { authAPI, servicesAPI, bookingsAPI } from '@/lib/api';

// Login
const response = await authAPI.login(phone, name);

// Get services
const services = await servicesAPI.getAll();

// Create booking
const booking = await bookingsAPI.create(data);
```

## 🎨 Design System

### Colors
- **Primary:** Blue (#3b82f6)
- **Success:** Green
- **Warning:** Yellow
- **Danger:** Red

### Components
- Responsive navigation header
- Service cards
- Booking forms
- Dashboard stats cards
- Status badges

## 🔐 Authentication

Authentication uses JWT tokens stored in localStorage:

```typescript
// After login
localStorage.setItem('token', token);
localStorage.setItem('user', JSON.stringify(user));

// For API calls
// Token automatically added via axios interceptor
```

## 📱 Responsive Design

- Mobile-first approach
- Breakpoints:
  - `sm:` 640px
  - `md:` 768px
  - `lg:` 1024px
  - `xl:` 1280px

## 🧪 Testing

To test the complete flow:

1. **User Flow:**
   - Visit `/signup` → Create account
   - Browse `/services` → Select service
   - Click service → Book with details
   - View `/dashboard` → See booking

2. **Provider Flow:**
   - Visit `/provider/login` → Login
   - View `/provider/dashboard` → See bookings
   - Send quotes → Update status

## 🚀 Deployment

```bash
# Build for production
npm run build

# Start production server
npm start
```

## 📝 Environment Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:4000  # Backend API URL
```

## 🔗 Links

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:4000
- **API Docs:** http://localhost:4000/api/docs

## 📊 Features Status

| Feature | Status |
|---------|--------|
| Homepage | ✅ Complete |
| Login/Signup | ✅ Complete |
| Services Listing | ✅ Complete |
| Service Booking | ✅ Complete |
| User Dashboard | ✅ Complete |
| Provider Dashboard | ✅ Complete |
| Wallet Integration | ✅ Complete |
| Rewards Integration | ✅ Complete |
| Real-time Updates | ⏳ Pending |
| Chat Feature | ⏳ Pending |
| Notifications | ⏳ Pending |

## 🎯 Next Steps

- [ ] Add real-time booking updates
- [ ] Implement chat feature
- [ ] Add push notifications
- [ ] Implement payment gateway
- [ ] Add provider profile pages
- [ ] Add reviews & ratings UI
- [ ] Implement address management
- [ ] Add booking history filters
- [ ] Implement discount code UI
- [ ] Add analytics dashboard

## 📄 License

Private - Home Solution Platform
