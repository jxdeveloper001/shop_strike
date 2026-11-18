import { createSupabaseServerClient } from "@/lib/supabase/server";
import { jsonError } from "@/lib/api-helpers";


/**
 * GET / POST /api/sync — cart + wishlist sync for signed-in users.
 *
 * The browser's localStorage cart/wishlist is the source of truth on
 * the device. On Google sign-in the client merges its guest items with
 * the server rows (union; cart quantities summed) and POSTs the merged
 * set here; GET returns the server rows so the merge can happen.
 *
 * Until the migration is applied, both methods return 503
 * { error: "sync_backend_not_configured" } and the client keeps using
 * local storage only — nothing is lost and nothing is claimed to sync.
 *
 * Cart rows are keyed by (user_id, product_id, color, size); wishlist
 * rows by (user_id, product_id). POST replaces the user's rows with the
 * posted set (upsert), so the merged set is exactly what the client
 * sent — it never overwrites with a partial guest set, because the
 * client always sends the full merged set.
 */

type SyncItem = { id: string; qty?: number; color?: string | null; size?: string | null };

function cleanItems(raw: unknown, withQty: boolean): SyncItem[] {
  if (!Array.isArray(raw)) return [];
  const out: SyncItem[] = [];
  for (const it of raw as unknown[]) {
    const o = it as Record<string, unknown>;
    if (typeof o.id !== "string" || !o.id) continue;
    const qty =
      withQty && typeof o.qty === "number" && Number.isInteger(o.qty) && o.qty > 0
        ? Math.min(o.qty, 99)
        : 1;
    out.push({
      id: o.id,
      qty,
      color: typeof o.color === "string" ? o.color : null,
      size: typeof o.size === "string" ? o.size : null,
    });
  }
  return out;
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
    return jsonError(401, "unauthorized", "Sign in to sync your cart and wishlist.");
  }
  const [cartRes, wishRes] = await Promise.all([
    supabase.from("cart_items").select("product_id, qty, color, size").eq("user_id", user.id),
    supabase.from("wishlist_items").select("product_id").eq("user_id", user.id),
  ]);
  if (cartRes.error || wishRes.error) {
    return jsonError(
      503,
      "sync_backend_not_configured",
      "Cart sync isn't connected yet (tables missing — apply the Supabase migration).",
    );
  }
  return Response.json({
    cart: (cartRes.data ?? []).map((r) => ({
      id: r.product_id,
      qty: r.qty,
      color: r.color ?? undefined,
      size: r.size ?? undefined,
    })),
    wishlist: (wishRes.data ?? []).map((r) => r.product_id),
  });
}

export async function POST(req: Request) {
  const { supabase, user } = await requireUser();
  if (!supabase || !user) {
    return jsonError(401, "unauthorized", "Sign in to sync your cart and wishlist.");
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError(400, "invalid_json", "Request body must be valid JSON.");
  }
  const b = body as Record<string, unknown>;
  const cart = cleanItems(b.cart, true);
  const wishlist = cleanItems(b.wishlist, false);

  // Replace the user's rows with the merged set in one go.
  const delCart = await supabase.from("cart_items").delete().eq("user_id", user.id);
  if (delCart.error) {
    return jsonError(
      503,
      "sync_backend_not_configured",
      "Cart sync isn't connected yet (tables missing — apply the Supabase migration).",
    );
  }
  if (cart.length > 0) {
    const { error } = await supabase.from("cart_items").insert(
      cart.map((i) => ({
        user_id: user.id,
        product_id: i.id,
        qty: i.qty ?? 1,
        color: i.color,
        size: i.size,
      })),
    );
    if (error) return jsonError(500, "sync_failed", "Cart sync failed — your items are still saved on this device.");
  }

  const delWish = await supabase.from("wishlist_items").delete().eq("user_id", user.id);
  if (delWish.error) {
    return jsonError(500, "sync_failed", "Wishlist sync failed — your items are still saved on this device.");
  }
  if (wishlist.length > 0) {
    const { error } = await supabase.from("wishlist_items").insert(
      wishlist.map((i) => ({ user_id: user.id, product_id: i.id })),
    );
    if (error) return jsonError(500, "sync_failed", "Wishlist sync failed — your items are still saved on this device.");
  }

  return Response.json({ synced: true, cartCount: cart.length, wishlistCount: wishlist.length });
}
