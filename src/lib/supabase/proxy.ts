import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseAnonKey, getSupabaseUrl, isSupabaseConfigured } from "./config";

/**
 * Refreshes the Supabase session on every request (official @supabase/ssr
 * pattern). When Supabase is not configured yet, requests pass through
 * untouched. getClaims() validates the JWT and refreshes an expired
 * token as a side effect; the refreshed cookies are written to both the
 * incoming request and the outgoing response.
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  if (!isSupabaseConfigured()) return supabaseResponse;

  // Anonymous visitor (no Supabase auth cookie — sb-<ref>-auth-token,
  // possibly chunked as .0/.1): there is no session to refresh, so
  // skip getClaims() entirely instead of paying a JWT validation on
  // every page view and RSC prefetch (2026-12-24 perf round).
  const hasAuthCookie = request.cookies
    .getAll()
    .some((c) => c.name.includes("-auth-token"));
  if (!hasAuthCookie) return supabaseResponse;

  const supabase = createServerClient(getSupabaseUrl(), getSupabaseAnonKey(), {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        );
      },
    },
  });

  // Do not run code between createServerClient and getClaims().
  await supabase.auth.getClaims();

  return supabaseResponse;
}
