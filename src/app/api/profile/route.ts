import { createSupabaseServerClient } from "@/lib/supabase/server";
import { jsonError } from "@/lib/api-helpers";


/**
 * GET / PUT /api/profile — the signed-in user's saved profile
 * (full name, phone, delivery addresses), stored in the `profiles`
 * table. Authenticated via the Supabase session cookie; the server
 * client enforces RLS (users can only read/write their own row).
 *
 * Until the migration is applied (or the anon key is missing), both
 * methods return 503 { error: "profile_backend_not_configured" } and
 * the client falls back to the device-local profile in localStorage.
 */

type ProfileInput = {
  full_name?: unknown;
  phone?: unknown;
  addresses?: unknown;
};

function clean(input: ProfileInput) {
  const fullName =
    typeof input.full_name === "string" ? input.full_name.trim().slice(0, 120) : "";
  const phone =
    typeof input.phone === "string" ? input.phone.trim().slice(0, 30) : "";
  const addresses = Array.isArray(input.addresses)
    ? (input.addresses as unknown[])
        .filter((a): a is string => typeof a === "string" && a.trim().length > 0)
        .map((a) => a.trim().slice(0, 500))
        .slice(0, 5)
    : [];
  return { full_name: fullName || null, phone: phone || null, addresses };
}

async function requireUser() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { supabase: null, user: null };
  const { data } = await supabase.auth.getUser();
  return { supabase, user: data?.user ?? null };
}

export async function GET() {
  const { supabase, user } = await requireUser();
  if (!supabase || !user) {
    return jsonError(401, "unauthorized", "Sign in to load your saved profile.");
  }
  const { data, error } = await supabase
    .from("profiles")
    .select("full_name, phone, addresses, updated_at")
    .eq("id", user.id)
    .maybeSingle();
  if (error) {
    return jsonError(
      503,
      "profile_backend_not_configured",
      "Saved profiles aren't connected yet (profiles table missing — apply the Supabase migration).",
    );
  }
  return Response.json({
    profile: data ?? { full_name: null, phone: null, addresses: [] },
  });
}

export async function PUT(req: Request) {
  const { supabase, user } = await requireUser();
  if (!supabase || !user) {
    return jsonError(401, "unauthorized", "Sign in to save your profile.");
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError(400, "invalid_json", "Request body must be valid JSON.");
  }
  const cleaned = clean(body as ProfileInput);
  const { error } = await supabase.from("profiles").upsert({
    id: user.id,
    ...cleaned,
    updated_at: new Date().toISOString(),
  });
  if (error) {
    return jsonError(
      503,
      "profile_backend_not_configured",
      "Saved profiles aren't connected yet (profiles table missing — apply the Supabase migration).",
    );
  }
  return Response.json({ saved: true, profile: cleaned });
}
