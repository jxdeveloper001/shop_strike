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
import { getProduct } from "@/data/products";

export type CartItem = {
  id: string;
  qty: number;
  color?: string;
  size?: string;
};

type StoreContextValue = {
  cart: CartItem[];
  wishlist: string[];
  cartCount: number;
  cartSubtotal: number;
  addToCart: (id: string, qty?: number, color?: string, size?: string) => void;
  removeFromCart: (id: string, color?: string, size?: string) => void;
  setQty: (id: string, qty: number, color?: string, size?: string) => void;
  clearCart: () => void;
  toggleWishlist: (id: string) => void;
  isWishlisted: (id: string) => boolean;
  toast: string | null;
  showToast: (msg: string) => void;
};

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_KEY = "shop-strike-cart";
const WISH_KEY = "shop-strike-wishlist";

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  // Hydration guard: the persist effects must not run before the initial
  // load has read localStorage, or they would overwrite saved state
  // with empty arrays.
  const [hydrated, setHydrated] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Hydration-safe: server renders empty, client loads persisted state
  // after mount (deferred so it is not a synchronous setState-in-effect).
  useEffect(() => {
    const t = setTimeout(() => {
      setCart(load<CartItem[]>(CART_KEY, []));
      setWishlist(load<string[]>(WISH_KEY, []));
      setHydrated(true);
    }, 0);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      /* storage unavailable */
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISH_KEY, JSON.stringify(wishlist));
    } catch {
      /* storage unavailable */
    }
  }, [wishlist, hydrated]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2500);
  }, []);

  const addToCart = useCallback(
    (id: string, qty = 1, color?: string, size?: string) => {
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
      showToast("Added to cart");
    },
    [showToast],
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

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback(
    (id: string) => {
      setWishlist((prev) => {
        const saved = prev.includes(id);
        showToast(saved ? "Removed from wishlist" : "Saved to wishlist");
        return saved ? prev.filter((x) => x !== id) : [...prev, id];
      });
    },
    [showToast],
  );

  const isWishlisted = useCallback(
    (id: string) => wishlist.includes(id),
    [wishlist],
  );

  const cartCount = useMemo(() => cart.reduce((s, i) => s + i.qty, 0), [cart]);

  const cartSubtotal = useMemo(
    () =>
      cart.reduce((s, i) => {
        const p = getProduct(i.id);
        return s + (p ? p.price * i.qty : 0);
      }, 0),
    [cart],
  );

  const value: StoreContextValue = {
    cart,
    wishlist,
    cartCount,
    cartSubtotal,
    addToCart,
    removeFromCart,
    setQty,
    clearCart,
    toggleWishlist,
    isWishlisted,
    toast,
    showToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
