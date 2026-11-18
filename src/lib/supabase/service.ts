import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseUrl } from "./config";

/**
 * Service-role Supabase client for Route Handlers ONLY.
 *
 * The service-role key bypasses Row Level Security, so it must NEVER be
 * imported by client components or shipped to the browser. It is read
 * from the server-only env var SUPABASE_SERVICE_ROLE_KEY (no NEXT_PUBLIC_
 * prefix). Returns null when the key is not set — callers must degrade
 * gracefully (clear "not configured" error) instead of faking success.
 */
export function getSupabaseServiceClient(): SupabaseClient | null {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) return null;
  return createClient(getSupabaseUrl(), serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

/** True when the service-role key is present (does not expose its value). */
export function isServiceConfigured(): boolean {
  return Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
}
