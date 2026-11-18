import { createHash, randomInt } from "node:crypto";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import { clientIp, isValidPhone, jsonError, normalizePhone, rateLimited } from "@/lib/api-helpers";


/**
 * OTP (SMS) for guest orders.
 *
 * GET  /api/otp/send  → { smsConfigured: boolean } — lets the checkout
 *                        know whether the OTP step exists at all.
 * POST /api/otp/send  → send a 6-digit code by SMS (Twilio).
 *
 * The plain code is NEVER stored and NEVER returned to the client —
 * only its SHA-256 hash is kept in `otp_verifications`, with a 10-minute
 * expiry and a 5-attempt limit (enforced in /api/otp/verify).
 *
 * Without Twilio credentials (TWILIO_ACCOUNT_SID + TWILIO_AUTH_TOKEN +
 * TWILIO_PHONE_NUMBER or TWILIO_MESSAGING_SERVICE_SID), POST returns
 * 503 { error: "sms_provider_not_configured" }. The code is never
 * invented, never auto-verified, and never sent back in the response.
 * Guest orders then proceed unverified (phone_verified=false) — see
 * /api/orders.
 */

function twilioConfigured(): boolean {
  return Boolean(
    process.env.TWILIO_ACCOUNT_SID &&
      process.env.TWILIO_AUTH_TOKEN &&
      (process.env.TWILIO_PHONE_NUMBER || process.env.TWILIO_MESSAGING_SERVICE_SID),
  );
}

export async function GET() {
  return Response.json({ smsConfigured: twilioConfigured() });
}

export async function POST(req: Request) {
  const ip = clientIp(req);
  if (rateLimited(`otp-send-ip:${ip}`, 10, 60 * 60 * 1000)) {
    return jsonError(429, "rate_limited", "Too many code requests — please try again later.");
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError(400, "invalid_json", "Request body must be valid JSON.");
  }
  const phoneRaw = typeof (body as Record<string, unknown>).phone === "string"
    ? ((body as Record<string, unknown>).phone as string).trim()
    : "";
  if (!isValidPhone(phoneRaw)) {
    return jsonError(400, "invalid_phone", "A valid phone number is required.");
  }
  const phone = normalizePhone(phoneRaw);
  if (rateLimited(`otp-send-phone:${phone}`, 3, 60 * 60 * 1000)) {
    return jsonError(
      429,
      "rate_limited",
      "Too many codes sent to this number — please wait an hour.",
    );
  }

  if (!twilioConfigured()) {
    return jsonError(
      503,
      "sms_provider_not_configured",
      "SMS verification isn't set up yet (no SMS provider configured).",
    );
  }

  const supabase = getSupabaseServiceClient();
  if (!supabase) {
    return jsonError(
      503,
      "order_backend_not_configured",
      "The order system isn't connected yet (service key missing).",
    );
  }

  const code = String(randomInt(100000, 1000000));
  const codeHash = createHash("sha256").update(code).digest("hex");
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

  const { error: insertError } = await supabase.from("otp_verifications").insert({
    phone,
    code_hash: codeHash,
    purpose: "guest_order",
    expires_at: expiresAt,
  });
  if (insertError) {
    return jsonError(
      503,
      "order_backend_not_configured",
      "The order system isn't connected yet (OTP table missing — apply the Supabase migration).",
    );
  }

  // Send via Twilio REST API (plain fetch — no extra SDK needed).
  const sid = process.env.TWILIO_ACCOUNT_SID!;
  const token = process.env.TWILIO_AUTH_TOKEN!;
  const params = new URLSearchParams({
    To: phone.startsWith("+") ? phone : `+${phone}`,
    Body: `Your Shop Strike verification code is ${code}. It expires in 10 minutes.`,
  });
  if (process.env.TWILIO_MESSAGING_SERVICE_SID) {
    params.set("MessagingServiceSid", process.env.TWILIO_MESSAGING_SERVICE_SID);
  } else {
    params.set("From", process.env.TWILIO_PHONE_NUMBER!);
  }
  let twilioRes: Response;
  try {
    twilioRes = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString("base64")}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: params,
      },
    );
  } catch {
    return jsonError(502, "sms_send_failed", "The SMS could not be sent — please try again.");
  }
  if (!twilioRes.ok) {
    return jsonError(502, "sms_send_failed", "The SMS could not be sent — please try again.");
  }

  return Response.json({ sent: true, expiresInSeconds: 600 });
}
