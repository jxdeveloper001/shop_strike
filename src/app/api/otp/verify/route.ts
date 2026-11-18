import { createHash, timingSafeEqual } from "node:crypto";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import { clientIp, isValidPhone, jsonError, normalizePhone, rateLimited } from "@/lib/api-helpers";


/**
 * POST /api/otp/verify — check a 6-digit SMS code for a phone number.
 *
 * Checks the SHA-256 hash (never the plain code), the 10-minute expiry
 * and a 5-attempt limit. On success it marks the row verified and
 * returns an opaque `verificationId`, which the client passes to
 * /api/orders — the orders route re-checks the row server-side before
 * marking an order phone_verified=true.
 *
 * On failure it returns a clear error and never reveals whether the
 * code or the phone was wrong beyond what the client needs to retry.
 */

export async function POST(req: Request) {
  const ip = clientIp(req);
  if (rateLimited(`otp-verify-ip:${ip}`, 20, 60 * 60 * 1000)) {
    return jsonError(429, "rate_limited", "Too many attempts — please try again later.");
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError(400, "invalid_json", "Request body must be valid JSON.");
  }
  const b = body as Record<string, unknown>;
  const phoneRaw = typeof b.phone === "string" ? b.phone.trim() : "";
  const code = typeof b.code === "string" ? b.code.trim() : "";
  if (!isValidPhone(phoneRaw) || !/^\d{6}$/.test(code)) {
    return jsonError(400, "invalid_code", "Enter the 6-digit code sent to your phone.");
  }
  const phone = normalizePhone(phoneRaw);

  const supabase = getSupabaseServiceClient();
  if (!supabase) {
    return jsonError(
      503,
      "order_backend_not_configured",
      "The order system isn't connected yet (service key missing).",
    );
  }

  // Latest still-valid, unverified code for this phone.
  const { data: row, error } = await supabase
    .from("otp_verifications")
    .select("id, code_hash, expires_at, attempts, verified_at")
    .eq("phone", phone)
    .eq("purpose", "guest_order")
    .is("verified_at", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error || !row) {
    return jsonError(400, "invalid_code", "No active code for this number — request a new one.");
  }
  if (new Date(row.expires_at).getTime() < Date.now()) {
    return jsonError(400, "code_expired", "The code has expired — request a new one.");
  }
  if (row.attempts >= 5) {
    return jsonError(400, "too_many_attempts", "Too many wrong attempts — request a new code.");
  }

  const suppliedHash = createHash("sha256").update(code).digest("hex");
  const expected = Buffer.from(row.code_hash, "hex");
  const supplied = Buffer.from(suppliedHash, "hex");
  const matches =
    expected.length === supplied.length && timingSafeEqual(expected, supplied);

  if (!matches) {
    await supabase
      .from("otp_verifications")
      .update({ attempts: row.attempts + 1 })
      .eq("id", row.id);
    return jsonError(400, "invalid_code", "Wrong code — please try again.");
  }

  const { error: updateError } = await supabase
    .from("otp_verifications")
    .update({ verified_at: new Date().toISOString(), attempts: row.attempts + 1 })
    .eq("id", row.id);
  if (updateError) {
    return jsonError(500, "verify_failed", "Verification could not be saved — please try again.");
  }

  return Response.json({ verified: true, verificationId: row.id });
}
