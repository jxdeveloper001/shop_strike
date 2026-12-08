// Shared guard for every /api/admin route (server-only). Verifies the
// master admin server-side and hands back the service-role client.
// Callers: `const g = await adminGuard(); if (g instanceof Response) return g;`
import type { SupabaseClient } from "@supabase/supabase-js";
import { getAdminUser, type AdminUser } from "@/lib/admin";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import { jsonError } from "@/lib/api-helpers";

export async function adminGuard(): Promise<
  { admin: AdminUser; svc: SupabaseClient } | Response
> {
  const admin = await getAdminUser();
  if (!admin)
    return jsonError(
      403,
      "forbidden",
      "Master admin access required. Sign in with the master admin Google account.",
    );
  const svc = getSupabaseServiceClient();
  if (!svc)
    return jsonError(
      503,
      "not_configured",
      "The server is not configured (service key missing).",
    );
  return { admin, svc };
}

/** Slug from a name: "Tan Leather Wallet" -> "tan-leather-wallet". */
export function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "item";
}
