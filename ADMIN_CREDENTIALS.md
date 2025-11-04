# 🔐 Admin Login Credentials

## Admin Portal Access

### Login URL
```
http://localhost:3000/admin/login
```

### Default Admin Credentials

**Email:** `admin@homesolution.com`  
**Password:** `Admin@123`

---

## Admin Dashboard Features

### 📊 Overview Statistics
- Total Users count
- Total Providers count
- Total Bookings (all statuses)
- Total Revenue (from completed bookings)

### 📈 Booking Status Breakdown
- Pending bookings
- Quoted bookings
- Confirmed bookings
- In Progress bookings
- Completed bookings
- Cancelled bookings

### ⚡ Quick Actions
- Manage Users
- Manage Providers
- View All Bookings
- System Settings

### 🔗 Platform Links
- View User Website
- Browse Services
- Provider Dashboard

---

## Security Notes

⚠️ **Important:**
- This is a demo/development setup
- In production, implement proper authentication
- Use secure password hashing (bcrypt)
- Add JWT token validation
- Implement role-based access control (RBAC)
- Add 2FA for admin accounts
- Use environment variables for credentials

---

## Production Setup Recommendations

### 1. Database Authentication
```typescript
// Use database for admin authentication
const admin = await db.query(
  'SELECT * FROM admins WHERE email = $1',
  [email]
);

// Verify password with bcrypt
const isValid = await bcrypt.compare(password, admin.password_hash);
```

### 2. JWT Token
```typescript
// Generate secure JWT token
const token = jwt.sign(
  { id: admin.id, role: 'admin' },
  process.env.JWT_SECRET,
  { expiresIn: '24h' }
);
```

### 3. Protected Routes
```typescript
// Middleware to check admin access
export function requireAdmin(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  
  if (decoded.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden' });
  }
  
  next();
}
```

---

## Admin API Endpoints

### Get Dashboard Stats
```
GET /api/admin/stats
Authorization: Bearer <admin-token>
```

**Response:**
```json
{
  "users": 150,
  "providers": 75,
  "bookings": {
    "pending": 10,
    "quoted": 5,
    "confirmed": 8,
    "in_progress": 3,
    "completed": 120,
    "cancelled": 4
  },
  "revenue": 125000.50
}
```

### Manage Cities
```
POST /api/admin/cities/:id/toggle
Authorization: Bearer <admin-token>
```

### Manage Services
```
POST /api/admin/services/:id/toggle
Authorization: Bearer <admin-token>
```

### Update Provider KYC
```
POST /api/admin/providers/:id/kyc
Authorization: Bearer <admin-token>
Body: { "status": "verified" }
```

### View All Bookings
```
GET /api/admin/bookings?status=pending&from_date=2025-01-01
Authorization: Bearer <admin-token>
```

---

## Admin Roles (Future Enhancement)

### Super Admin
- Full system access
- Manage other admins
- System configuration
- Database management

### Admin
- View all data
- Manage users & providers
- Handle bookings
- View reports

### Support Admin
- View bookings
- Chat support
- Handle complaints
- Limited access

---

## Testing Admin Features

### 1. Login
```bash
# Visit admin login
http://localhost:3000/admin/login

# Enter credentials
Email: admin@homesolution.com
Password: Admin@123
```

### 2. View Dashboard
```bash
# After login, you'll be redirected to
http://localhost:3000/admin/dashboard
```

### 3. Test API Endpoints
```powershell
# Get admin stats
$headers = @{Authorization="Bearer admin-token"}
Invoke-RestMethod -Uri http://localhost:4000/api/admin/stats -Headers $headers
```

---

## Quick Start

1. **Start Backend:**
   ```powershell
   cd services/api
   npm run dev
   ```

2. **Start Frontend:**
   ```powershell
   cd apps/web
   npm run dev
   ```

3. **Access Admin:**
   - Open: http://localhost:3000/admin/login
   - Login with credentials above
   - View dashboard and stats

---

## Support

For admin access issues:
- Check if backend API is running
- Verify credentials are correct
- Clear browser cache/localStorage
- Check browser console for errors

---

**Last Updated:** November 4, 2025  
**Version:** 1.0.0
