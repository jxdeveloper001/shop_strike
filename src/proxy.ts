import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

/**
 * Next.js 16 renamed `middleware.ts` to `proxy.ts` (exported function
 * `middleware` -> `proxy`); a file still named middleware.ts does not
 * execute. This proxy only refreshes the Supabase session — it is not a
 * security boundary and it does not redirect unauthenticated users.
 */
export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  // 2026-12-28 load fix: only run the proxy when a Supabase auth
  // cookie exists (base name or chunked .0/.1). Guests have no session
  // to refresh, and running proxy on every guest page view forced an
  // origin/function round-trip (US regions, X-Vercel-Cache: PRERENDER
  // Age: 0 on every hit) instead of a plain edge-cache HIT like other
  // Vercel sites — from Dhaka that meant slow/aborted first loads.
  // Cookie name is sb-<project-ref>-auth-token for this Supabase
  // project; if the project ref ever changes, update these keys
  // (worst case the session refresh is skipped, auth still works).
  matcher: [
    {
      source:
        "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
      has: [{ type: "cookie", key: "sb-syjgzrljjntidlfndc-auth-token" }],
    },
    {
      source:
        "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
      has: [{ type: "cookie", key: "sb-syjgzrljjntidlfndc-auth-token.0" }],
    },
  ],
};
