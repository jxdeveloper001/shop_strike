-- Shop Strike admin — migration 0003: grant service_role access to app tables.
--
-- Root cause (2026-12-09): migration 0002 created the admin tables
-- (products, categories, banners, site_settings) via raw SQL without
-- GRANTs, so the service_role the server APIs connect with had NO table
-- privileges. Every admin read/write failed with Postgres 42501
-- "permission denied for table ...", surfaced as generic db_error.
-- The same was true for the pre-admin tables (orders, profiles,
-- cart_items, wishlist_items, otp_verifications) from migration 0001.
-- This migration grants the service_role full DML on all nine tables.
-- It is idempotent (GRANT is a no-op when already granted).
-- Applied live 2026-12-09 12:45 +06 via Supabase SQL Editor; verified
-- 63 rows in information_schema.role_table_grants (7 privileges x 9 tables).

GRANT SELECT, INSERT, UPDATE, DELETE ON public.products TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.categories TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.banners TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_settings TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.orders TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cart_items TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.wishlist_items TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.otp_verifications TO service_role;
