import { getCatalog } from "@/lib/catalog-server";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  clientIp,
  deliveryFeeFor,
  isValidPhone,
  jsonError,
  normalizePhone,
  rateLimited,
} from "@/lib/api-helpers";


/**
 * POST /api/orders — create an order (guest or Google-signed-in user).
 *
 * Real server-side checks, no frontend-only trust:
 *  - every product_id must exist in the server catalog; qty must be an
 *    integer > 0; the total is RECOMPUTED from catalog prices — the
 *    client-supplied total is ignored entirely.
 *  - customer_name, a valid phone and a full address are required.
 *  - rate limit: 5 orders / 10 minutes / IP (in-memory, per-instance —
 *    best-effort, not a distributed limiter; see lib/api-helpers).
 *  - idempotency: the client must send an `Idempotency-Key` header (a
 *    UUID per order attempt). A repeat key returns the existing order
 *    instead of creating a duplicate.
 *  - duplicate detection: same owner + same items + same total within
 *    15 minutes returns 409.
 *  - guest orders store phone_verified=false unless a verified OTP
 *    token (verificationId from /api/otp/verify) is presented. A guest
 *    order REQUIRES that token only when the SMS provider (Twilio) is
 *    configured; otherwise it proceeds unverified and the response says
 *    so — the UI never claims a phone was verified when it wasn't.
 *  - Cloudflare Turnstile: a token is verified server-side only when
 *    one is sent AND TURNSTILE_SECRET_KEY is configured. No widget is
 *    rendered in the checkout yet, so no token is ever sent and
 *    Turnstile is dormant until the widget is added.
 *
 * Without SUPABASE_SERVICE_ROLE_KEY (or when the tables don't exist
 * yet), this returns 503 { error: "order_backend_not_configured" } and
 * the checkout falls back to its local order flow — it never fakes a
 * server order.
 */

type OrderItemInput = { id: string; qty: number; color?: string; size?: string };

function isSmsConfigured(): boolean {
  return Boolean(
    process.env.TWILIO_ACCOUNT_SID &&
      process.env.TWILIO_AUTH_TOKEN &&
      (process.env.TWILIO_PHONE_NUMBER || process.env.TWILIO_MESSAGING_SERVICE_SID),
  );
}

async function verifyTurnstile(token: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token }),
    });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}

function normalizeItems(items: OrderItemInput[]) {
  return [...items]
    .map((i) => ({ id: i.id, qty: i.qty, color: i.color ?? null, size: i.size ?? null }))
    .sort((a, b) =>
      `${a.id}|${a.color ?? ""}|${a.size ?? ""}`.localeCompare(
        `${b.id}|${b.color ?? ""}|${b.size ?? ""}`,
      ),
    );
}

export async function POST(req: Request) {
  const ip = clientIp(req);
  if (rateLimited(`orders:${ip}`, 5, 10 * 60 * 1000)) {
    return jsonError(
      429,
      "rate_limited",
      "Too many orders from this address — please wait a few minutes and try again.",
    );
  }

  const idempotencyKey = req.headers.get("Idempotency-Key")?.trim();
  if (!idempotencyKey) {
    return jsonError(400, "missing_idempotency_key", "Idempotency-Key header is required.");
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError(400, "invalid_json", "Request body must be valid JSON.");
  }
  const b = body as Record<string, unknown>;

  const customerName = typeof b.customer_name === "string" ? b.customer_name.trim() : "";
  const phoneRaw = typeof b.phone === "string" ? b.phone.trim() : "";
  const address = typeof b.address === "string" ? b.address.trim() : "";
  const guestId = typeof b.guest_id === "string" ? b.guest_id.trim() : "";
  const verificationId = typeof b.verification_id === "string" ? b.verification_id.trim() : "";
  const turnstileToken = typeof b.turnstile_token === "string" ? b.turnstile_token.trim() : "";
  const itemsRaw = b.items;

  if (!customerName) {
    return jsonError(400, "missing_name", "Full name is required.");
  }
  if (!isValidPhone(phoneRaw)) {
    return jsonError(400, "invalid_phone", "A valid phone number is required.");
  }
  if (address.length < 8) {
    return jsonError(400, "invalid_address", "A full delivery address is required.");
  }
  if (!Array.isArray(itemsRaw) || itemsRaw.length === 0 || itemsRaw.length > 50) {
    return jsonError(400, "invalid_items", "The order must contain 1–50 items.");
  }

  // Validate items against the server catalog and recompute the price.
  // Client-supplied prices/totals are never trusted.
  const catalog = await getCatalog();
  const getProduct = (id: string) => catalog.products.find((p) => p.id === id);
  const items: OrderItemInput[] = [];
  for (const raw of itemsRaw as unknown[]) {
    const it = raw as Record<string, unknown>;
    const id = typeof it.id === "string" ? it.id : "";
    const qty = it.qty;
    if (!id || typeof qty !== "number" || !Number.isInteger(qty) || qty < 1 || qty > 99) {
      return jsonError(400, "invalid_items", "Each item needs a valid product id and a quantity of 1–99.");
    }
    if (!getProduct(id)) {
      return jsonError(400, "unknown_product", `Unknown product: ${id}.`);
    }
    items.push({
      id,
      qty,
      color: typeof it.color === "string" ? it.color : undefined,
      size: typeof it.size === "string" ? it.size : undefined,
    });
  }

  const phone = normalizePhone(phoneRaw);
  const normalized = normalizeItems(items);
  let subtotal = 0;
  const snapshot = normalized.map((i) => {
    const p = getProduct(i.id)!;
    subtotal += p.price * i.qty;
    return { id: i.id, name: p.name, price: p.price, qty: i.qty, color: i.color, size: i.size };
  });
  const deliveryFee = deliveryFeeFor(subtotal);
  const total = subtotal + deliveryFee;

  // Who is ordering? A signed-in user (via the session cookie) or a guest.
  let userId: string | null = null;
  try {
    const serverClient = await createSupabaseServerClient();
    const { data } = (await serverClient?.auth.getUser()) ?? { data: null };
    userId = data?.user?.id ?? null;
  } catch {
    userId = null;
  }
  if (!userId && !guestId) {
    return jsonError(400, "missing_owner", "A guest_id is required for guest orders.");
  }

  // Turnstile: verify a token only when one is actually sent AND the
  // secret is configured. No Turnstile widget is rendered in the
  // checkout yet, so no token is ever sent — requiring one here would
  // break every order the moment the secret is set. Until the widget
  // is added, Turnstile is dormant by design.
  if (turnstileToken && process.env.TURNSTILE_SECRET_KEY) {
    if (!(await verifyTurnstile(turnstileToken))) {
      return jsonError(400, "captcha_failed", "Bot check failed — please try again.");
    }
  }

  const supabase = getSupabaseServiceClient();
  if (!supabase) {
    return jsonError(
      503,
      "order_backend_not_configured",
      "The order system isn't connected yet (service key missing).",
    );
  }

  // Probe: are the tables actually there? A missing migration must give
  // the same clear 503 as a missing key — never a fake success.
  const probe = await supabase.from("orders").select("id", { head: true }).limit(0);
  if (probe.error) {
    return jsonError(
      503,
      "order_backend_not_configured",
      "The order system isn't connected yet (orders table missing — apply the Supabase migration).",
    );
  }

  // Idempotency: a repeat key returns the existing order, no duplicate.
  const { data: existing } = await supabase
    .from("orders")
    .select("id, total, phone_verified, status")
    .eq("idempotency_key", idempotencyKey)
    .maybeSingle();
  if (existing) {
    return Response.json({
      orderId: existing.id,
      orderNumber: `SS-${String(existing.id).slice(0, 8).toUpperCase()}`,
      total: Number(existing.total),
      phoneVerified: existing.phone_verified,
      status: existing.status,
      duplicate: true,
    });
  }

  // Duplicate detection: same owner + same items + same total < 15 min.
  const fifteenMinAgo = new Date(Date.now() - 15 * 60 * 1000).toISOString();
  let dupQuery = supabase
    .from("orders")
    .select("id, items, total")
    .gte("created_at", fifteenMinAgo)
    .eq("total", total);
  dupQuery = userId ? dupQuery.eq("user_id", userId) : dupQuery.eq("guest_id", guestId);
  const { data: recent } = await dupQuery;
  const snapshotJson = JSON.stringify(snapshot);
  if (
    recent?.some((o) => JSON.stringify(o.items) === snapshotJson && Number(o.total) === total)
  ) {
    return jsonError(
      409,
      "duplicate_order",
      "An identical order was placed in the last 15 minutes.",
    );
  }

  // OTP: guest orders need a verified token ONLY when SMS is configured.
  let phoneVerified = false;
  if (isSmsConfigured() && !userId) {
    if (!verificationId) {
      return jsonError(
        400,
        "phone_verification_required",
        "Please verify your phone number with the SMS code before placing the order.",
      );
    }
    const { data: otp } = await supabase
      .from("otp_verifications")
      .select("id, phone, verified_at, expires_at")
      .eq("id", verificationId)
      .eq("phone", phone)
      .not("verified_at", "is", null)
      .maybeSingle();
    if (!otp || new Date(otp.expires_at).getTime() < Date.now() - 30 * 60 * 1000) {
      return jsonError(400, "invalid_verification", "Phone verification is invalid or expired.");
    }
    phoneVerified = true;
  } else if (verificationId && userId) {
    // Signed-in user who verified anyway — honour a valid token.
    const { data: otp } = await supabase
      .from("otp_verifications")
      .select("id, phone, verified_at, expires_at")
      .eq("id", verificationId)
      .eq("phone", phone)
      .not("verified_at", "is", null)
      .maybeSingle();
    if (otp) phoneVerified = true;
  }

  const { data: order, error } = await supabase
    .from("orders")
    .insert({
      user_id: userId,
      guest_id: userId ? null : guestId,
      customer_name: customerName,
      phone,
      address,
      items: snapshot,
      subtotal,
      delivery_fee: deliveryFee,
      total,
      phone_verified: phoneVerified,
      idempotency_key: idempotencyKey,
      status: "pending",
    })
    .select("id")
    .single();

  if (error || !order) {
    // A race on the unique idempotency key: return the existing order.
    if (error?.code === "23505") {
      const { data: raced } = await supabase
        .from("orders")
        .select("id, total, phone_verified, status")
        .eq("idempotency_key", idempotencyKey)
        .maybeSingle();
      if (raced) {
        return Response.json({
          orderId: raced.id,
          orderNumber: `SS-${String(raced.id).slice(0, 8).toUpperCase()}`,
          total: Number(raced.total),
          phoneVerified: raced.phone_verified,
          status: raced.status,
          duplicate: true,
        });
      }
    }
    return jsonError(500, "order_failed", "The order could not be saved — please try again.");
  }

  return Response.json(
    {
      orderId: order.id,
      orderNumber: `SS-${String(order.id).slice(0, 8).toUpperCase()}`,
      subtotal,
      deliveryFee,
      total,
      phoneVerified,
      status: "pending",
    },
    { status: 201 },
  );
}
