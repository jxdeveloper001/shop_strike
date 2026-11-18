# Shop Strike — Supabase backend setup

This folder holds the database migration for the Shop Strike guest +
Google-auth system. **The migration is NOT applied automatically.**
Until it is applied, the app runs in local-only mode: cart, wishlist,
profile and orders live in the browser's localStorage, and the
`/api/orders`, `/api/otp/*`, `/api/profile` and `/api/sync` routes return
clear "not configured" JSON errors instead of pretending to work.

## 1. Apply the migration

Option A — Supabase Dashboard (no CLI needed):

1. Open the Supabase project (https://syjgzrljjntidlfndndc.supabase.co) →
   **SQL Editor** → **New query**.
2. Paste the entire contents of
   `supabase/migrations/0001_shop_strike_backend.sql` and press **Run**.
3. Confirm it reports success. The tables appear under **Table Editor**.

Option B — Supabase CLI:

```bash
supabase link --project-ref syjgzrljjntidlfndndc
supabase db push
```

## 2. Environment variables (Vercel → Project → Settings → Environment Variables)

| Variable | Where | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Production (already set) | Public Supabase URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Production (already set) | Public anon/publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | **Production, server only** | Lets the `/api/orders` and `/api/otp` routes write orders/OTP rows. **Never** put this in a `NEXT_PUBLIC_*` variable and never ship it to the browser. Get it from Supabase Dashboard → Project Settings → API → `service_role` secret key. |
| `TWILIO_ACCOUNT_SID` | Production (optional) | SMS OTP sending |
| `TWILIO_AUTH_TOKEN` | Production (optional) | SMS OTP sending |
| `TWILIO_PHONE_NUMBER` | Production (optional) | The Twilio number OTP texts are sent from. Use `TWILIO_MESSAGING_SERVICE_SID` instead if you send via a Messaging Service. |
| `TURNSTILE_SECRET_KEY` | Production (optional) | Cloudflare Turnstile bot check on orders |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Production (optional) | Turnstile widget key (browser-safe) |

After adding server variables, **redeploy** — server env vars are read at
runtime, but a fresh deployment is the reliable way to pick them up.

## 3. What works without each piece

- **No migration applied:** everything still works locally — guest cart,
  wishlist, guest profile and local (SS-XXXXX) orders. No backend sync,
  no server orders, no OTP.
- **Migration applied, no service-role key:** same as above — the API
  routes return `order_backend_not_configured` (503) and the checkout
  falls back to the local order flow.
- **Migration + service-role key, no Twilio:** server orders work with
  full validation, rate limiting, idempotency and duplicate detection.
  Guest orders are accepted with `phone_verified = false` and the UI
  never claims the phone was verified.
- **+ Twilio:** guest checkout requires a 6-digit SMS OTP before the
  order is confirmed; verified orders are stored with
  `phone_verified = true`.
- **+ Turnstile keys:** no widget is rendered yet, so no token is ever
  sent; the orders route will verify a token if one is sent and the
  secret is set. Turnstile is dormant until the widget is added.

## 4. Tables created by 0001

- `profiles` — `id` (auth.users), `full_name`, `phone`, `addresses`
  (jsonb array), `updated_at`. RLS: users manage only their own row.
- `cart_items` — `user_id`, `product_id`, `qty`, `color`, `size`;
  unique per (user, product, color, size). RLS: own rows only.
- `wishlist_items` — `user_id`, `product_id`; unique per (user,
  product). RLS: own rows only.
- `orders` — `user_id` (nullable), `guest_id` (nullable),
  `customer_name`, `phone`, `address`, `items` (jsonb), `subtotal`,
  `delivery_fee`, `total`, `phone_verified`, `idempotency_key`
  (unique), `status`, `created_at`. RLS: users can read only their own
  orders; guest orders are service-role only. **No insert policy for
  browser clients** — orders are created only through `/api/orders`.
- `otp_verifications` — `phone`, `code_hash` (SHA-256, never the plain
  code), `purpose`, `expires_at`, `attempts`, `verified_at`. RLS on,
  **no policies** — service-role only.
