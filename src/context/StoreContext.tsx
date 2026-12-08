"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useCatalog, catalogProduct } from "@/context/CatalogContext";
import { useAuth } from "@/context/AuthContext";
import {
  mergeCarts,
  mergeWishlists,
  sameCart,
  sameStrList,
} from "@/lib/cartSync";

export type CartItem = {
  id: string;
  qty: number;
  color?: string;
  size?: string;
};

/** An order as recorded on this device (local order history). */
export type LocalOrder = {
  orderNo: string;
  serverOrderId?: string | null;
  date: string; // ISO timestamp
  items: { id: string; name: string; price: number; qty: number; color?: string; size?: string }[];
  total: number;
  name: string;
  phone: string;
  address: string;
  phoneVerified: boolean;
};

type StoreContextValue = {
  cart: CartItem[];
  wishlist: string[];
  cartCount: number;
  cartSubtotal: number;
  /** Items added to the cart since it was last viewed — the header badge.
      It clears when the cart is opened and comes back on the next add. */
  cartBadgeCount: number;
  /** Mark the cart as seen (clears the header badge). */
  markCartSeen: () => void;
  addToCart: (id: string, qty?: number, color?: string, size?: string) => boolean;
  removeFromCart: (id: string, color?: string, size?: string) => void;
  setQty: (id: string, qty: number, color?: string, size?: string) => void;
  clearCart: () => void;
  toggleWishlist: (id: string) => void;
  isWishlisted: (id: string) => boolean;
  toast: string | null;
  showToast: (msg: string) => void;
  /** Persistent per-browser guest id — links guest orders before sign-in. */
  guestId: string | null;
  /** Local order history (this browser only), newest first. */
  orders: LocalOrder[];
  recordOrder: (order: LocalOrder) => void;
  /** Order number of the order just placed — the Orders tab shows the
      5-second thank-you popup for it once, then it is cleared. */
  justPlacedOrderNo: string | null;
  clearJustPlaced: () => void;
  /** False when localStorage throws (e.g. private mode) — state then lives in memory only. */
  storageAvailable: boolean;
};

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_KEY = "shop-strike-cart";
const WISH_KEY = "shop-strike-wishlist";
const GUEST_KEY = "shop-strike-guest-id";
const ORDERS_KEY = "shop-strike-orders";
const CART_NEW_KEY = "shop-strike-cart-new";
// The cart/wishlist as last successfully synced to the server. The
// 3-way merge in the migration effect reads these, so re-running the
// merge on every reload is safe (see src/lib/cartSync.ts).
const SYNCED_CART_KEY = "shop-strike-synced-cart";
const SYNCED_WISH_KEY = "shop-strike-synced-wishlist";
const MAX_LOCAL_ORDERS = 20;

function safeGet(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

/** The last successfully synced cart/wishlist, or null when never synced. */
function loadSynced<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function saveSynced(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable — the next merge falls back to MAX */
  }
}

function newGuestId(): string {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return `guest_${crypto.randomUUID()}`;
    }
  } catch {
    /* fall through to the fallback below */
  }
  return `guest_${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const { user, openLoginModal } = useAuth();
  const catalog = useCatalog();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [orders, setOrders] = useState<LocalOrder[]>([]);
  const [guestId, setGuestId] = useState<string | null>(null);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  // Items added to the cart since it was last viewed — the header
  // badge. It clears when the cart is opened and comes back on the
  // next add (see markCartSeen / addToCart below).
  const [cartNewCount, setCartNewCount] = useState(0);
  // Order number of the order just placed — the Orders tab shows the
  // 5-second thank-you popup for it once, then it is cleared.
  const [justPlacedOrderNo, setJustPlacedOrderNo] = useState<string | null>(null);
  // Hydration guard: the persist effects must not run before the initial
  // load has read localStorage, or they would overwrite saved state
  // with empty arrays.
  const [hydrated, setHydrated] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cartRef = useRef<CartItem[]>([]);
  const wishlistRef = useRef<string[]>([]);
  const syncedUserRef = useRef<string | null>(null);
  const migratingRef = useRef(false);

  useEffect(() => {
    cartRef.current = cart;
  }, [cart]);
  useEffect(() => {
    wishlistRef.current = wishlist;
  }, [wishlist]);

  // Hydration-safe: server renders empty, client loads persisted state
  // after mount (deferred so it is not a synchronous setState-in-effect).
  // Also creates the persistent guest id on first visit.
  useEffect(() => {
    const t = setTimeout(() => {
      let id = safeGet(GUEST_KEY);
      if (!id) {
        id = newGuestId();
        try {
          localStorage.setItem(GUEST_KEY, id);
        } catch {
          setTimeout(() => setStorageAvailable(false), 0);
        }
      }
      setGuestId(id);
      setCart(load<CartItem[]>(CART_KEY, []));
      setWishlist(load<string[]>(WISH_KEY, []));
      setOrders(load<LocalOrder[]>(ORDERS_KEY, []));
      setCartNewCount(load<number>(CART_NEW_KEY, 0));
      setHydrated(true);
    }, 0);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      setTimeout(() => setStorageAvailable(false), 0);
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISH_KEY, JSON.stringify(wishlist));
    } catch {
      setTimeout(() => setStorageAvailable(false), 0);
    }
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    } catch {
      setTimeout(() => setStorageAvailable(false), 0);
    }
  }, [orders, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_NEW_KEY, JSON.stringify(cartNewCount));
    } catch {
      setTimeout(() => setStorageAvailable(false), 0);
    }
  }, [cartNewCount, hydrated]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2500);
  }, []);

  const recordOrder = useCallback((order: LocalOrder) => {
    setOrders((prev) => [order, ...prev].slice(0, MAX_LOCAL_ORDERS));
    setJustPlacedOrderNo(order.orderNo);
  }, []);

  const clearJustPlaced = useCallback(() => setJustPlacedOrderNo(null), []);

  // The header badge shows only the items added since the cart was
  // last viewed (never more than what is actually in the cart).
  const markCartSeen = useCallback(() => setCartNewCount(0), []);

  // Guest → Google migration: when a signed-in user appears, merge the
  // guest's local cart/wishlist with the account's server rows and push
  // the merged set to /api/sync. The account's existing items are NEVER
  // overwritten with the guest set — the merged set is what is sent.
  // The merge is a 3-way merge against the last synced snapshot (see
  // src/lib/cartSync.ts): re-running it on every reload is safe, so
  // the old bug — identical copies summed again and again, 1 → 2 → 4
  // … → 64 — cannot happen. If the backend is not reachable
  // (migration not applied), this does nothing at all: the session
  // keeps using local storage, nothing is cleared, and no sync is
  // claimed. If the push fails, all guest data stays local and an
  // error toast is shown.
  useEffect(() => {
    if (!hydrated) return;
    if (!user) {
      syncedUserRef.current = null;
      return;
    }
    if (syncedUserRef.current === user.email || migratingRef.current) return;
    syncedUserRef.current = user.email;
    migratingRef.current = true;
    (async () => {
      try {
        const getRes = await fetch("/api/sync");
        if (!getRes.ok) return; // backend not configured — local-only mode
        const server = (await getRes.json()) as {
          cart?: CartItem[];
          wishlist?: string[];
        };
        const localCart = cartRef.current;
        const localWish = wishlistRef.current;
        const serverCart = Array.isArray(server.cart) ? server.cart : [];
        const serverWish = Array.isArray(server.wishlist) ? server.wishlist : [];
        const snapCart = loadSynced<CartItem[]>(SYNCED_CART_KEY);
        const snapWish = loadSynced<string[]>(SYNCED_WISH_KEY);
        const mergedCart = mergeCarts(serverCart, localCart, snapCart);
        const mergedWish = mergeWishlists(serverWish, localWish, snapWish);

        const cartChanged = !sameCart(mergedCart, localCart);
        const wishChanged = !sameStrList(mergedWish, localWish);
        const serverChanged =
          !sameCart(mergedCart, serverCart) || !sameStrList(mergedWish, serverWish);
        if (!cartChanged && !wishChanged && !serverChanged) {
          // Already in sync everywhere — just make sure the snapshot exists.
          if (snapCart === null) saveSynced(SYNCED_CART_KEY, mergedCart);
          if (snapWish === null) saveSynced(SYNCED_WISH_KEY, mergedWish);
          return;
        }

        const postRes = await fetch("/api/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ cart: mergedCart, wishlist: mergedWish }),
        });
        if (!postRes.ok) {
          showToast("Couldn't sync your guest items — they're still saved on this device.");
          return;
        }
        if (cartChanged) setCart(mergedCart);
        if (wishChanged) setWishlist(mergedWish);
        saveSynced(SYNCED_CART_KEY, mergedCart);
        saveSynced(SYNCED_WISH_KEY, mergedWish);
        if (cartChanged || wishChanged) {
          showToast("Your guest cart and wishlist were saved to your Google account.");
        }
      } catch {
        showToast("Couldn't sync your guest items — they're still saved on this device.");
      } finally {
        migratingRef.current = false;
      }
    })();
  }, [user, hydrated, showToast]);

  // Sign-in required: guests can browse and explore, but adding to
  // the cart needs a Google account — a guest gets the same Google
  // sign-in popup the profile icon opens, and nothing is added.
  const addToCart = useCallback(
    (id: string, qty = 1, color?: string, size?: string) => {
      if (!user) {
        openLoginModal();
        return false;
      }
      setCart((prev) => {
        const idx = prev.findIndex(
          (i) => i.id === id && i.color === color && i.size === size,
        );
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], qty: next[idx].qty + qty };
          return next;
        }
        return [...prev, { id, qty, color, size }];
      });
      // The header badge counts items added since the cart was last
      // viewed — it comes back on the next add after being seen.
      setCartNewCount((c) => c + qty);
      showToast("Added to cart");
      return true;
    },
    [showToast, user, openLoginModal],
  );

  const removeFromCart = useCallback(
    (id: string, color?: string, size?: string) => {
      setCart((prev) =>
        prev.filter(
          (i) => !(i.id === id && i.color === color && i.size === size),
        ),
      );
      showToast("Removed from cart");
    },
    [showToast],
  );

  const setQty = useCallback((id: string, qty: number, color?: string, size?: string) => {
    setCart((prev) => {
      if (qty <= 0)
        return prev.filter(
          (i) => !(i.id === id && i.color === color && i.size === size),
        );
      return prev.map((i) =>
        i.id === id && i.color === color && i.size === size
          ? { ...i, qty }
          : i,
      );
    });
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setCartNewCount(0);
    // Also clear the server copy (best-effort): otherwise the next
    // sign-in/reload would merge the server's stale items back into
    // the cart — the ordered items would come back, then double.
    // On success the synced snapshot is reset to empty; on failure
    // the snapshot is left alone, and the next merge's delta
    // (local 0 − snapshot old) removes the stale items anyway.
    (async () => {
      try {
        const res = await fetch("/api/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ cart: [], wishlist: wishlistRef.current }),
        });
        if (res.ok) saveSynced(SYNCED_CART_KEY, []);
      } catch {
        /* server unavailable — the local cart is already empty */
      }
    })();
  }, []);

  // Sign-in required: guests can browse, but saving to the wishlist
  // needs a Google account — a guest gets the same Google sign-in
  // popup the profile icon opens, and nothing is saved.
  const toggleWishlist = useCallback(
    (id: string) => {
      if (!user) {
        openLoginModal();
        return;
      }
      setWishlist((prev) => {
        const saved = prev.includes(id);
        showToast(saved ? "Removed from wishlist" : "Saved to wishlist");
        return saved ? prev.filter((x) => x !== id) : [...prev, id];
      });
    },
    [showToast, user, openLoginModal],
  );

  const isWishlisted = useCallback(
    (id: string) => wishlist.includes(id),
    [wishlist],
  );

  const cartCount = useMemo(() => cart.reduce((s, i) => s + i.qty, 0), [cart]);

  // The header badge: only the items added since the cart was last
  // viewed — never more than what is actually in the cart.
  const cartBadgeCount = useMemo(
    () => Math.max(0, Math.min(cartNewCount, cartCount)),
    [cartNewCount, cartCount],
  );

  const cartSubtotal = useMemo(
    () =>
      cart.reduce((s, i) => {
        const p = catalogProduct(catalog, i.id);
        return s + (p ? p.price * i.qty : 0);
      }, 0),
    [cart, catalog],
  );

  const value: StoreContextValue = {
    cart,
    wishlist,
    cartCount,
    cartBadgeCount,
    markCartSeen,
    cartSubtotal,
    addToCart,
    removeFromCart,
    setQty,
    clearCart,
    toggleWishlist,
    isWishlisted,
    toast,
    showToast,
    guestId,
    orders,
    recordOrder,
    justPlacedOrderNo,
    clearJustPlaced,
    storageAvailable,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
