// Master-admin authorization — server-only. The admin panel and every
// /api/admin route call getAdminUser() and refuse the request unless the
// signed-in Google account is EXACTLY the master admin email. This is
// enforced on the server on every request; no client-side check alone
// grants access, and the admin UI never renders for anyone else.
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const MASTER_ADMIN_EMAIL = "junayedhossain.pro@gmail.com";

export type AdminUser = { email: string; name: string };

/**
 * The signed-in master admin, or null. Verifies the session server-side
 * (Supabase Auth, from the request cookies) and requires the exact
 * master-admin email AND a confirmed email address. Google accounts are
 * confirmed by Google, but the check is kept per the spec.
 */
export async function getAdminUser(): Promise<AdminUser | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  try {
    const { data } = await supabase.auth.getUser();
    const u = data.user;
    if (!u || !u.email) return null;
    if (u.email.toLowerCase() !== MASTER_ADMIN_EMAIL) return null;
    if (!u.email_confirmed_at) return null;
    const meta = (u.user_metadata ?? {}) as Record<string, unknown>;
    const name =
      (typeof meta.full_name === "string" && meta.full_name) ||
      (typeof meta.name === "string" && meta.name) ||
      u.email.split("@")[0];
    return { email: u.email, name };
  } catch {
    return null;
  }
}
