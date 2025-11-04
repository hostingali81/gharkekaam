-- Drop All Tables Script
-- WARNING: This will delete ALL data in your database!
-- Run this in Supabase SQL Editor to reset the database

-- Drop tables in reverse dependency order
DROP TABLE IF EXISTS training CASCADE;
DROP TABLE IF EXISTS chats CASCADE;
DROP TABLE IF EXISTS discounts CASCADE;
DROP TABLE IF EXISTS reward_transactions CASCADE;
DROP TABLE IF EXISTS wallet_transactions CASCADE;
DROP TABLE IF EXISTS ratings CASCADE;
DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS services CASCADE;
DROP TABLE IF EXISTS user_addresses CASCADE;
DROP TABLE IF EXISTS providers CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS cities CASCADE;
DROP TABLE IF EXISTS admins CASCADE;

-- Drop custom types
DROP TYPE IF EXISTS reward_tx_type CASCADE;
DROP TYPE IF EXISTS wallet_tx_type CASCADE;
DROP TYPE IF EXISTS booking_status CASCADE;
DROP TYPE IF EXISTS kyc_status CASCADE;

-- Verify all tables are dropped
SELECT tablename FROM pg_tables WHERE schemaname = 'public';
