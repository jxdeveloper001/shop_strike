-- Shop Strike backend schema — migration 0001
-- Apply in the Supabase Dashboard (SQL Editor) or with `supabase db push`.
-- See supabase/README.md. Until this migration is applied, the app runs
-- in local-only mode: cart/wishlist/orders stay in the browser and the
-- /api routes return clear "not configured" errors instead of fake success.
--
-- Tables:
--   profiles        — saved name/phone/addresses for Google-signed-in users
--   cart_items      — per-user cart, synced from the browser on sign-in
--   wishlist_items  — per-user wishlist, synced from the browser on sign-in
--   orders          — orders created by the /api/orders route (service role)
--   otp_verifications — SHA-256 hashes of SMS OTP codes for guest orders
--
-- Row Level Security is ON for every table. Authenticated users can only
-- touch their own rows. Guest orders (user_id IS NULL) are service-role
-- only — there is NO policy that lets anon/authenticated users read them.
-- Guest order history in the profile comes from the browser's own
-- localStorage, never from a public query.

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  addresses jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "users read own profile" on public.profiles;
create policy "users read own profile" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "users insert own profile" on public.profiles;
create policy "users insert own profile" on public.profiles
  for insert with check (auth.uid() = id);

drop policy if exists "users update own profile" on public.profiles;
create policy "users update own profile" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- ---------------------------------------------------------------------------
-- cart_items
-- ---------------------------------------------------------------------------
create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id text not null,
  qty int not null check (qty > 0),
  color text,
  size text,
  updated_at timestamptz not null default now(),
  unique (user_id, product_id, color, size)
);

alter table public.cart_items enable row level security;

drop policy if exists "users manage own cart" on public.cart_items;
create policy "users manage own cart" on public.cart_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index if not exists cart_items_user_idx on public.cart_items (user_id);

-- ---------------------------------------------------------------------------
-- wishlist_items
-- ---------------------------------------------------------------------------
create table if not exists public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id text not null,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

alter table public.wishlist_items enable row level security;

drop policy if exists "users manage own wishlist" on public.wishlist_items;
create policy "users manage own wishlist" on public.wishlist_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index if not exists wishlist_items_user_idx on public.wishlist_items (user_id);

-- ---------------------------------------------------------------------------
-- orders
-- ---------------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  guest_id text,
  customer_name text not null,
  phone text not null,
  address text not null,
  items jsonb not null,
  subtotal numeric not null,
  delivery_fee numeric not null default 0,
  total numeric not null,
  phone_verified boolean not null default false,
  idempotency_key text not null unique,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  constraint orders_owner_check check (user_id is not null or guest_id is not null)
);

alter table public.orders enable row level security;

-- Authenticated users can read ONLY their own orders. Guest orders
-- (user_id IS NULL) are readable only by the service role (bypasses RLS).
drop policy if exists "users read own orders" on public.orders;
create policy "users read own orders" on public.orders
  for select using (auth.uid() = user_id);

-- Orders are created server-side only, through /api/orders with the
-- service-role key. There is intentionally NO insert policy for
-- anon/authenticated users: nobody can insert orders from the browser.

create index if not exists orders_user_idx on public.orders (user_id);
create index if not exists orders_guest_idx on public.orders (guest_id);
create index if not exists orders_created_idx on public.orders (created_at desc);
create index if not exists orders_idempotency_idx on public.orders (idempotency_key);

-- ---------------------------------------------------------------------------
-- otp_verifications
-- ---------------------------------------------------------------------------
create table if not exists public.otp_verifications (
  id uuid primary key default gen_random_uuid(),
  phone text not null,
  code_hash text not null,
  purpose text not null default 'guest_order',
  expires_at timestamptz not null,
  attempts int not null default 0,
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.otp_verifications enable row level security;

-- No policies at all: OTP rows are service-role only (the /api/otp
-- routes). Nobody can read or write them from the browser.

create index if not exists otp_phone_idx on public.otp_verifications (phone, created_at desc);
