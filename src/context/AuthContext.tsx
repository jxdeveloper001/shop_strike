"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * Unified signed-in user. `source` tells the two sign-in paths apart:
 * "supabase" = real Google sign-in via Supabase Auth, "demo" = the
 * local demo account (offline fallback, unchanged from before).
 */
export type ShopUser = {
  name: string;
  email: string;
  source: "supabase" | "demo";
  avatarUrl?: string | null;
};

// Backwards-compatible alias for the old demo-only user type.
export type DemoUser = ShopUser;

type AuthContextValue = {
  user: ShopUser | null;
  /** True once NEXT_PUBLIC_SUPABASE_URL + ANON_KEY are set. */
  supabaseConfigured: boolean;
  loginDemo: () => void;
  signInWithGoogle: () => Promise<{ configured: boolean; error?: string }>;
  logout: () => Promise<void>;
  loginModalOpen: boolean;
  openLoginModal: () => void;
  closeLoginModal: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const AUTH_KEY = "shop-strike-auth";

const DEMO_USER: ShopUser = {
  name: "Demo Shopper",
  email: "demo@shopstrike.local",
  source: "demo",
};

function toShopUser(u: SupabaseUser): ShopUser {
  const meta = (u.user_metadata ?? {}) as Record<string, unknown>;
  const pick = (key: string) =>
    typeof meta[key] === "string" && meta[key] ? (meta[key] as string) : null;
  return {
    name: pick("full_name") ?? pick("name") ?? u.email?.split("@")[0] ?? "Shopper",
    email: u.email ?? "",
    source: "supabase",
    avatarUrl: pick("avatar_url") ?? pick("picture"),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [demoUser, setDemoUser] = useState<ShopUser | null>(null);
  const [supabaseUser, setSupabaseUser] = useState<ShopUser | null>(null);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  // Hydration guard: the persist effect must not run before the initial
  // load has read localStorage, or it would delete the saved session.
  const [hydrated, setHydrated] = useState(false);
  const supabaseListenerRef = useRef<{ unsubscribe: () => void } | null>(null);

  // A real Google session takes priority over the demo account.
  const user = supabaseUser ?? demoUser;
  const supabaseConfigured = isSupabaseConfigured();

  // Hydration-safe: server renders logged-out, client loads persisted
  // demo session after mount (deferred so it is not a synchronous
  // setState-in-effect).
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const raw = localStorage.getItem(AUTH_KEY);
        if (raw) setDemoUser(JSON.parse(raw) as ShopUser);
      } catch {
        /* storage unavailable */
      }
      setHydrated(true);
    }, 0);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (demoUser) localStorage.setItem(AUTH_KEY, JSON.stringify(demoUser));
      else localStorage.removeItem(AUTH_KEY);
    } catch {
      /* storage unavailable */
    }
  }, [demoUser, hydrated]);

  // Supabase session: pick up an existing session, then stay in sync via
  // onAuthStateChange. No-op entirely when Supabase is not configured.
  useEffect(() => {
    const t = setTimeout(() => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;
      supabase.auth
        .getSession()
        .then(({ data }) => {
          if (data.session?.user) setSupabaseUser(toShopUser(data.session.user));
        })
        .catch(() => {
          /* auth unavailable */
        });
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        setSupabaseUser(session?.user ? toShopUser(session.user) : null);
      });
      supabaseListenerRef.current = data.subscription;
    }, 0);
    return () => {
      clearTimeout(t);
      supabaseListenerRef.current?.unsubscribe();
      supabaseListenerRef.current = null;
    };
  }, []);

  const loginDemo = useCallback(() => {
    setDemoUser(DEMO_USER);
    setLoginModalOpen(false);
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return { configured: false };
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) return { configured: true, error: error.message };
    return { configured: true };
  }, []);

  const logout = useCallback(async () => {
    setDemoUser(null);
    setSupabaseUser(null);
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch {
        /* already signed out */
      }
    }
  }, []);

  const openLoginModal = useCallback(() => setLoginModalOpen(true), []);
  const closeLoginModal = useCallback(() => setLoginModalOpen(false), []);

  return (
    <AuthContext.Provider
      value={{
        user,
        supabaseConfigured,
        loginDemo,
        signInWithGoogle,
        logout,
        loginModalOpen,
        openLoginModal,
        closeLoginModal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
