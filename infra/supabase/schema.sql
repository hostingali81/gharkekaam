-- Core schema for Home Solution
create table if not exists cities (
  id bigserial primary key,
  name text not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists users (
  id bigserial primary key,
  name text not null,
  phone text not null unique,
  email text unique,
  password_hash text,
  created_at timestamptz not null default now()
);

create table if not exists user_addresses (
  id bigserial primary key,
  user_id bigint not null references users(id) on delete cascade,
  city_id bigint not null references cities(id),
  label text,
  address_line text,
  lat double precision not null,
  long double precision not null,
  created_at timestamptz not null default now()
);

create type kyc_status as enum ('pending','verified','rejected');

create table if not exists providers (
  id bigserial primary key,
  name text not null,
  phone text not null unique,
  email text unique,
  skills jsonb not null default '[]',
  radius_km integer not null default 5,
  fixed_location boolean not null default false,
  live_location jsonb,
  city_id bigint references cities(id),
  kyc_status kyc_status not null default 'pending',
  portfolio jsonb default '[]',
  rating_avg numeric(3,2) default 0,
  rating_count integer default 0,
  created_at timestamptz not null default now()
);

create table if not exists services (
  id bigserial primary key,
  category text not null,
  sub_service text not null,
  base_price numeric(10,2) not null default 0,
  travel_charge numeric(10,2) not null default 0,
  is_active boolean not null default true,
  min_radius_km integer default 0,
  max_radius_km integer default 50,
  created_at timestamptz not null default now()
);

create type booking_status as enum ('pending','quoted','confirmed','in_progress','completed','cancelled');

create table if not exists bookings (
  id bigserial primary key,
  user_id bigint not null references users(id),
  provider_id bigint references providers(id),
  service_id bigint not null references services(id),
  address_id bigint references user_addresses(id),
  city_id bigint references cities(id),
  status booking_status not null default 'pending',
  user_quote numeric(10,2),
  provider_quote numeric(10,2),
  agreed_amount numeric(10,2),
  base_amount numeric(10,2),
  travel_charge numeric(10,2),
  rental_charge numeric(10,2),
  discount_amount numeric(10,2) default 0,
  wallet_amount numeric(10,2) default 0,
  rewards_amount numeric(10,2) default 0,
  tax_amount numeric(10,2) default 0,
  total_amount numeric(10,2),
  scheduled_at timestamptz,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists ratings (
  id bigserial primary key,
  booking_id bigint not null references bookings(id) on delete cascade,
  score integer not null check (score between 1 and 5),
  text text,
  photo text,
  created_at timestamptz not null default now()
);

create type wallet_tx_type as enum ('cashback','payment','refund','adjustment');
create table if not exists wallet_transactions (
  id bigserial primary key,
  user_id bigint not null references users(id) on delete cascade,
  amount numeric(10,2) not null,
  type wallet_tx_type not null,
  booking_id bigint references bookings(id),
  created_at timestamptz not null default now()
);

create type reward_tx_type as enum ('earn','redeem','expire');
create table if not exists reward_transactions (
  id bigserial primary key,
  user_id bigint not null references users(id) on delete cascade,
  points integer not null,
  type reward_tx_type not null,
  expiry date,
  booking_id bigint references bookings(id),
  created_at timestamptz not null default now()
);

create table if not exists discounts (
  id bigserial primary key,
  code text not null unique,
  type text not null, -- percent/fixed
  value numeric(10,2) not null,
  max_uses integer,
  used_count integer default 0,
  expiry date,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists chats (
  id bigserial primary key,
  booking_id bigint not null references bookings(id) on delete cascade,
  sender_id bigint not null,
  sender_role text not null check (sender_role in ('user','provider','admin')),
  message text,
  created_at timestamptz not null default now()
);

create table if not exists training (
  id bigserial primary key,
  provider_id bigint not null references providers(id) on delete cascade,
  module text not null,
  score integer,
  attempted_at timestamptz not null default now()
);

create table if not exists admins (
  id bigserial primary key,
  name text not null,
  role text not null,
  permissions jsonb not null default '[]',
  phone text unique,
  email text unique,
  created_at timestamptz not null default now()
);
