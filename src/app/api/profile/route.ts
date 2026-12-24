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
  birthday?: unknown;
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
  // Birthday: YYYY-MM-DD from sign-up, validated as a real past date.
  const rawBirthday =
    typeof input.birthday === "string" ? input.birthday.trim() : "";
  let birthday: string | null = null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(rawBirthday)) {
    const d = new Date(`${rawBirthday}T00:00:00Z`);
    if (!Number.isNaN(d.getTime()) && d <= new Date() && d.getUTCFullYear() >= 1900) {
      birthday = rawBirthday;
    }
  }
  return { full_name: fullName || null, phone: phone || null, birthday, addresses };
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
  // birthday arrives with migration 0004 — fall back to the pre-0004
  // column list (and to user_metadata) until it's applied.
  let { data, error } = await supabase
    .from("profiles")
    .select("full_name, phone, birthday, addresses, updated_at")
    .eq("id", user.id)
    .maybeSingle();
  if (error) {
    const retry = await supabase
      .from("profiles")
      .select("full_name, phone, addresses, updated_at")
      .eq("id", user.id)
      .maybeSingle();
    data = retry.data ? { ...retry.data, birthday: null } : null;
    error = retry.error;
  }
  if (error) {
    return jsonError(
      503,
      "profile_backend_not_configured",
      "Saved profiles aren't connected yet (profiles table missing — apply the Supabase migration).",
    );
  }
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const metaStr = (k: string) =>
    typeof meta[k] === "string" && meta[k] ? (meta[k] as string) : null;
  return Response.json({
    profile: {
      full_name: data?.full_name ?? metaStr("full_name") ?? metaStr("name"),
      phone: data?.phone ?? user.phone ?? metaStr("phone"),
      birthday: data?.birthday ?? metaStr("birthday"),
      addresses: data?.addresses ?? [],
      email: user.email ?? null,
    },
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
  let { error } = await supabase.from("profiles").upsert({
    id: user.id,
    ...cleaned,
    updated_at: new Date().toISOString(),
  });
  if (error && cleaned.birthday) {
    // profiles.birthday missing (migration 0004 not applied yet) —
    // save the rest; birthday stays safe in user_metadata.
    const { birthday: _birthday, ...withoutBirthday } = cleaned;
    void _birthday;
    ({ error } = await supabase.from("profiles").upsert({
      id: user.id,
      ...withoutBirthday,
      updated_at: new Date().toISOString(),
    }));
  }
  if (error) {
    return jsonError(
      503,
      "profile_backend_not_configured",
      "Saved profiles aren't connected yet (profiles table missing — apply the Supabase migration).",
    );
  }
  return Response.json({ saved: true, profile: cleaned });
}
