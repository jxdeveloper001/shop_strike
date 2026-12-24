-- Shop Strike auth — migration 0004: birthday on profiles + the
-- table GRANTs the browser (authenticated role) needs.
--
-- Why: sign-up now collects Full Name, Email-or-Phone, Birthday and
-- Password. Name/phone already have columns (0001); birthday does
-- not. Also, this project's tables were created without default
-- privileges (see 0003 for service_role), so the `authenticated`
-- role the browser connects as has RLS policies but possibly no
-- table privileges — without GRANTs, PostgREST returns 42501 and
-- profile/cart/wishlist sync silently fails. RLS still restricts
-- every row to its owner; these GRANTs only open the table door.
--
-- Idempotent: safe to run once in the Supabase Dashboard SQL Editor.
-- Do NOT re-run 0001/0002 (0002 re-seeds banners).

-- Birthday collected at sign-up (also kept in auth user_metadata, so
-- the app works before this migration is applied).
alter table public.profiles
  add column if not exists birthday date;

-- Browser access for signed-in users (RLS policies from 0001 apply:
-- users can only touch their own rows).
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.cart_items to authenticated;
grant select, insert, update, delete on public.wishlist_items to authenticated;
-- Orders stay server-created (service role); signed-in users may read
-- their own (policy "users read own orders" from 0001).
grant select on public.orders to authenticated;

-- service_role already has full DML from 0003; re-assert for profiles
-- so this file is self-contained if run on a fresh project.
grant select, insert, update, delete on public.profiles to service_role;
