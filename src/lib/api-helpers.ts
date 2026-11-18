/**
 * Small shared helpers for the Shop Strike API routes.
 * Server-only code — never imported by client components.
 */

export const FREE_DELIVERY_OVER = 3000;
export const DELIVERY_FEE = 80;

export function deliveryFeeFor(subtotal: number): number {
  return subtotal >= FREE_DELIVERY_OVER || subtotal === 0 ? 0 : DELIVERY_FEE;
}

/** Loose but real phone check: optional +, 10–15 digits after cleanup. */
export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/[\s\-()]/g, "");
  return /^\+?\d{10,15}$/.test(digits);
}

export function normalizePhone(phone: string): string {
  return phone.replace(/[\s\-()]/g, "");
}

/**
 * In-memory per-key sliding-window rate limiter.
 * Best-effort only: each serverless instance keeps its own counters, so
 * it is NOT a distributed limiter. It stops casual abuse from one IP;
 * real distributed limiting belongs in front of the app (e.g. Vercel
 * Firewall / Upstash) if abuse ever becomes a problem.
 */
const windows = new Map<string, number[]>();

export function rateLimited(
  key: string,
  max: number,
  windowMs: number,
): boolean {
  const now = Date.now();
  const hits = (windows.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= max) {
    windows.set(key, hits);
    return true;
  }
  hits.push(now);
  windows.set(key, hits);
  return false;
}

export function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() ?? "unknown";
  return req.headers.get("x-real-ip") ?? "unknown";
}

export function jsonError(status: number, error: string, message: string) {
  return Response.json({ error, message }, { status });
}
