/**
 * Pure cart / wishlist sync helpers (no React, no I/O) — unit-testable.
 *
 * The old merge summed the local cart and the server cart on every
 * sign-in / page load, and its run guard was an in-memory ref that
 * resets on every page load. So identical copies were summed again
 * and again: 1 → 2 → 4 → 8 … → 64, and an order's items came back
 * from the server after the local cart was cleared. This 3-way merge
 * is idempotent: re-running it with the same inputs returns the same
 * cart, because only the DELTA since the last successful sync is
 * applied.
 */

export type SyncCartItem = {
  id: string;
  qty: number;
  color?: string;
  size?: string;
};

export const cartKey = (i: SyncCartItem) =>
  `${i.id}|${i.color ?? ""}|${i.size ?? ""}`;

/**
 * Merge the account's server cart with this browser's local cart.
 * - `server`: the cart from /api/sync.
 * - `local`: this browser's cart.
 * - `snapshot`: the cart as last successfully synced (null = never synced).
 *
 * Per item: merged = server + (local − snapshot), clamped to [0, 99].
 * - Identical copies (local == server == snapshot) merge to themselves.
 * - A guest addition after the last sync (local > snapshot) is added.
 * - A local clear (order placed / Clear cart) removes the item even if
 *   the server still holds it — local 0 − snapshot old = −old, which
 *   cancels the server copy instead of resurrecting it.
 * - No snapshot yet (first sync after this fix): take the MAX per item
 *   instead of summing, so already-identical copies are not doubled.
 */
export function mergeCarts(
  server: SyncCartItem[],
  local: SyncCartItem[],
  snapshot: SyncCartItem[] | null,
): SyncCartItem[] {
  const serverMap = new Map(server.map((i) => [cartKey(i), i.qty]));
  const localMap = new Map(local.map((i) => [cartKey(i), i.qty]));
  const snapMap = new Map((snapshot ?? []).map((i) => [cartKey(i), i.qty]));
  const out: SyncCartItem[] = [];
  for (const key of new Set([
    ...serverMap.keys(),
    ...localMap.keys(),
    ...snapMap.keys(),
  ])) {
    const serverQty = serverMap.get(key) ?? 0;
    const localQty = localMap.get(key) ?? 0;
    const snapQty = snapMap.get(key) ?? 0;
    const qty =
      snapshot === null
        ? Math.min(99, Math.max(serverQty, localQty))
        : Math.min(99, Math.max(0, serverQty + (localQty - snapQty)));
    if (qty <= 0) continue;
    const src =
      local.find((i) => cartKey(i) === key) ??
      server.find((i) => cartKey(i) === key) ??
      (snapshot ?? []).find((i) => cartKey(i) === key);
    if (src) out.push({ ...src, qty });
  }
  return out;
}

/**
 * Wishlist 3-way merge: server ∪ local, minus items the user removed
 * locally since the last sync (in the snapshot but no longer local).
 */
export function mergeWishlists(
  server: string[],
  local: string[],
  snapshot: string[] | null,
): string[] {
  const snapSet = new Set(snapshot ?? []);
  return Array.from(new Set([...server, ...local])).filter(
    (id) => !(snapshot !== null && snapSet.has(id) && !local.includes(id)),
  );
}

/** Order-insensitive cart equality (same items, same quantities). */
export function sameCart(a: SyncCartItem[], b: SyncCartItem[]): boolean {
  if (a.length !== b.length) return false;
  const m = new Map(a.map((i) => [cartKey(i), i.qty]));
  return b.every((i) => m.get(cartKey(i)) === i.qty);
}

/** Order-insensitive string-list equality. */
export function sameStrList(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const s = new Set(a);
  return b.every((x) => s.has(x));
}
