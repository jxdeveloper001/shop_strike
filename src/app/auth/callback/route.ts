import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Auth callback: Supabase redirects here with ?code= after Google
 * sign-in, email confirmation, or a password-reset link
 * (?next=/reset-password). Exchanges the code for a session, then
 * redirects to `next` (default "/"). Missing/invalid code, an
 * ?error= from Supabase (expired link), or an unconfigured project
 * sends the user back to /login with an error flag.
 *
 * Serves both local (http://localhost:3000/auth/callback) and
 * production (https://shopstrike.vercel.app/auth/callback) redirects.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const rawNext = searchParams.get("next") ?? "/";
  // Only allow same-site relative redirects (no open redirects).
  const next =
    rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/";

  if (code) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        const forwardedHost = request.headers.get("x-forwarded-host");
        const isLocalEnv = process.env.NODE_ENV === "development";
        if (isLocalEnv) {
          return NextResponse.redirect(`${origin}${next}`);
        } else if (forwardedHost) {
          return NextResponse.redirect(`https://${forwardedHost}${next}`);
        } else {
          return NextResponse.redirect(`${origin}${next}`);
        }
      }
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_error`);
}
