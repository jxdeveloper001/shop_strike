/**
 * Supabase configuration check.
 *
 * The Supabase URL and anon key come from environment variables only
 * (NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY) — they are
 * never hardcoded. Until the user adds them (Vercel env vars), every
 * Supabase helper in this folder degrades gracefully: clients return
 * null, the proxy passes requests through, and the login UI keeps the
 * existing demo login working.
 */
export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

export function getSupabaseUrl(): string {
  return process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
}

export function getSupabaseAnonKey(): string {
  return process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
}
