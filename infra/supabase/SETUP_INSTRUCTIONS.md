# Supabase Database Setup Instructions

## Current Status
- ❌ Database has only 2 tables (admin_users, service_categories)
- ✅ Need to create 14 tables from schema.sql

## Quick Setup (5 minutes)

### Step 1: Open Supabase SQL Editor
1. Go to: https://supabase.com/dashboard/project/fdntjjupwlizcuoilsxh/sql
2. Click **"New Query"**

### Step 2: Drop Existing Tables
Copy and paste this into SQL Editor:

```sql
-- Clean slate: Drop all existing tables
DROP TABLE IF EXISTS admin_users CASCADE;
DROP TABLE IF EXISTS service_categories CASCADE;
DROP TABLE IF EXISTS cities CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS providers CASCADE;
DROP TABLE IF EXISTS services CASCADE;
DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS user_addresses CASCADE;
DROP TABLE IF EXISTS ratings CASCADE;
DROP TABLE IF EXISTS wallet_transactions CASCADE;
DROP TABLE IF EXISTS reward_transactions CASCADE;
DROP TABLE IF EXISTS discounts CASCADE;
DROP TABLE IF EXISTS chats CASCADE;
DROP TABLE IF EXISTS training CASCADE;
DROP TABLE IF EXISTS admins CASCADE;

DROP TYPE IF EXISTS kyc_status CASCADE;
DROP TYPE IF EXISTS booking_status CASCADE;
DROP TYPE IF EXISTS wallet_tx_type CASCADE;
DROP TYPE IF EXISTS reward_tx_type CASCADE;
```

Click **RUN** ✅

### Step 3: Create All Tables
1. Open file: `c:\Users\Dell\CascadeProjects\home-solution\infra\supabase\schema.sql`
2. Copy **ENTIRE** file contents (Ctrl+A, Ctrl+C)
3. Paste into Supabase SQL Editor
4. Click **RUN** ✅

### Step 4: Verify Tables Created
Run this query:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_type = 'BASE TABLE'
ORDER BY table_name;
```

You should see:
- admins
- bookings
- chats
- cities
- discounts
- providers
- ratings
- reward_transactions
- services
- training
- user_addresses
- users
- wallet_transactions

**Total: 13 tables** ✅

### Step 5: Test API
Back in your terminal:

```powershell
cd c:\Users\Dell\CascadeProjects\home-solution\services\api
.\test-flow.ps1
```

**Expected Result:** All 18 steps should complete successfully! 🎉

## Troubleshooting

### If you get "relation already exists" error:
- Run Step 2 (drop tables) again
- Make sure you clicked RUN

### If you get "type already exists" error:
- The DROP TYPE commands in Step 2 should fix this
- Run Step 2 again

### If tables are missing:
- Check that you copied the ENTIRE schema.sql file
- Look for any error messages in Supabase SQL Editor

## After Setup

Once tables are created, you can:

1. **Test all endpoints:**
   ```powershell
   .\test-flow.ps1
   ```

2. **Test working endpoints only:**
   ```powershell
   .\simple-test.ps1
   ```

3. **View API docs:**
   - Open: http://localhost:4000/api/docs

4. **Check admin stats:**
   - GET http://localhost:4000/api/admin/stats

## Next Steps

After successful setup:
- [ ] All 50+ API endpoints will work
- [ ] Can start building web app
- [ ] Can start building mobile apps
- [ ] Database is production-ready

## Support

If you encounter any issues:
1. Check Supabase SQL Editor for error messages
2. Run `node get-schema.js` to see current schema
3. Review error logs in terminal where API is running
