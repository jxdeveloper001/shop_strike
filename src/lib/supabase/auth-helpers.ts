import type { SupabaseClient, User as SupabaseUser } from "@supabase/supabase-js";

/**
 * Shared helpers for the email-or-phone auth experience.
 *
 * Identifier rules:
 *  - Anything containing "@" is treated as an email address.
 *  - Anything else is treated as a phone number and normalised to
 *    E.164. Bangladeshi local numbers (01XXXXXXXXX) become +8801…;
 *    numbers already carrying a country code keep it.
 *
 * Phone accounts go through real Supabase phone auth
 * (signUp / signInWithPassword with `phone`). That requires an SMS
 * provider (Twilio etc.) configured in the Supabase dashboard —
 * without one, Supabase returns an error and we surface it honestly.
 * No OTP is ever faked client-side.
 */

export type Identifier =
  | { kind: "email"; email: string }
  | { kind: "phone"; phone: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(value: string): boolean {
  return EMAIL_RE.test(value.trim());
}

/** Normalise a user-typed phone number to E.164, or null if implausible. */
export function normalizePhone(raw: string): string | null {
  const cleaned = raw.replace(/[\s\-()]/g, "");
  if (!/^\+?\d+$/.test(cleaned)) return null;
  let digits = cleaned.replace(/^\+/, "");
  // Bangladeshi local format: 01XXXXXXXXX (11 digits) → +8801XXXXXXXXX
  if (/^01\d{9}$/.test(digits)) digits = `880${digits.slice(1)}`;
  // Bare BD number without trunk 0: 1XXXXXXXXX (10 digits)
  else if (/^1\d{9}$/.test(digits)) digits = `880${digits}`;
  if (digits.length < 7 || digits.length > 15) return null;
  return `+${digits}`;
}

export function parseIdentifier(raw: string): Identifier | null {
  const value = raw.trim();
  if (!value) return null;
  if (value.includes("@")) {
    return isValidEmail(value) ? { kind: "email", email: value.toLowerCase() } : null;
  }
  const phone = normalizePhone(value);
  return phone ? { kind: "phone", phone } : null;
}

export function validatePassword(password: string): string | null {
  if (password.length < 8) return "Password must be at least 8 characters.";
  if (!/[a-zA-Z]/.test(password) || !/\d/.test(password)) {
    return "Password must include at least one letter and one number.";
  }
  return null;
}

/** Birthday from an <input type="date"> value (YYYY-MM-DD). */
export function validateBirthday(value: string): string | null {
  if (!value) return "Please enter your birthday.";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "Please enter a valid birthday.";
  const now = new Date();
  if (date > now) return "Birthday can't be in the future.";
  if (date.getFullYear() < 1900) return "Please enter a valid birthday.";
  return null;
}

/**
 * Turn a raw Supabase auth error into a specific, human message.
 * `context` tunes the wording (sign-in vs sign-up vs reset).
 */
export function humanAuthError(
  error: { message?: string; code?: string; status?: number } | null | undefined,
  context: "signin" | "signup" | "reset" | "resend",
): string {
  const msg = (error?.message ?? "").toLowerCase();
  const code = error?.code ?? "";

  if (
    msg.includes("phone") &&
    (msg.includes("disabled") ||
      msg.includes("not enabled") ||
      msg.includes("provider") ||
      msg.includes("sms") ||
      msg.includes("unsupported"))
  ) {
    return "Phone sign-in isn't switched on yet — please use your email address for now. (Shop Strike still needs to connect an SMS provider.)";
  }
  if (code === "invalid_credentials" || msg.includes("invalid login credentials")) {
    return context === "signin"
      ? "That email/phone and password don't match an account. Check for typos, or tap “Forgot password?” if you've forgotten it."
      : "Those details don't match an existing account.";
  }
  if (code === "email_not_confirmed" || msg.includes("email not confirmed")) {
    return "Your email isn't verified yet. Open the confirmation link we emailed you, then sign in — or resend the confirmation below.";
  }
  if (
    code === "user_already_exists" ||
    code === "email_exists" ||
    code === "phone_exists" ||
    msg.includes("already registered") ||
    msg.includes("already exists")
  ) {
    return "An account with this email or phone already exists. Try signing in instead.";
  }
  if (code === "weak_password" || msg.includes("password should be") || msg.includes("weak")) {
    return "That password is too weak. Use at least 8 characters with a letter and a number.";
  }
  if (
    code === "over_email_send_rate_limit" ||
    code === "over_request_rate_limit" ||
    msg.includes("rate limit") ||
    msg.includes("too many requests") ||
    error?.status === 429
  ) {
    return "Too many attempts just now — please wait a minute and try again.";
  }
  if (msg.includes("invalid email") || code === "validation_failed") {
    return "That doesn't look like a valid email address or phone number.";
  }
  if (msg.includes("signups not allowed") || code === "signup_disabled") {
    return "New accounts are temporarily disabled. Please try again later.";
  }
  if (msg.includes("fetch") || msg.includes("network")) {
    return "Couldn't reach the sign-in service — check your connection and try again.";
  }
  return error?.message
    ? `Something went wrong: ${error.message}`
    : "Something went wrong — please try again.";
}

export type ProfileDetails = {
  fullName?: string | null;
  phone?: string | null;
  birthday?: string | null;
};

/**
 * Upsert the signed-in user's profiles row (RLS: own row only).
 * Birthday lives in user_metadata always; the profiles.birthday column
 * arrives with migration 0004 — until it's applied, the upsert retries
 * without birthday so sign-up/sign-in never breaks on a missing column.
 * Best-effort: failures are swallowed (auth itself already succeeded).
 */
export async function upsertProfile(
  supabase: SupabaseClient,
  user: SupabaseUser,
  details: ProfileDetails,
): Promise<void> {
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const pick = (key: string) =>
    typeof meta[key] === "string" && meta[key] ? (meta[key] as string) : null;
  const base: Record<string, unknown> = {
    id: user.id,
    full_name: details.fullName ?? pick("full_name") ?? pick("name"),
    phone: details.phone ?? user.phone ?? pick("phone"),
    updated_at: new Date().toISOString(),
  };
  const birthday = details.birthday ?? pick("birthday");
  try {
    if (birthday) {
      const { error } = await supabase
        .from("profiles")
        .upsert({ ...base, birthday });
      if (!error) return;
      // Column missing (migration 0004 not applied yet) or no grant —
      // fall through to the pre-0004 shape.
    }
    await supabase.from("profiles").upsert(base);
  } catch {
    /* profile sync is best-effort; metadata still holds the details */
  }
}
