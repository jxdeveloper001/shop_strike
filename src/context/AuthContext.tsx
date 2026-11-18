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
 * Signed-in user — comes only from a real Google sign-in via
 * Supabase Auth. There is no demo account anymore.
 */
export type ShopUser = {
  name: string;
  email: string;
  avatarUrl?: string | null;
};

type AuthContextValue = {
  user: ShopUser | null;
  /** True once NEXT_PUBLIC_SUPABASE_URL + ANON_KEY are set. */
  supabaseConfigured: boolean;
  signInWithGoogle: () => Promise<{ configured: boolean; error?: string }>;
  logout: () => Promise<void>;
  loginModalOpen: boolean;
  openLoginModal: () => void;
  closeLoginModal: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

// Legacy demo-session key — removed on mount (see below) so old demo
// sessions left in browsers don't linger.
const AUTH_KEY = "shop-strike-auth";

function toShopUser(u: SupabaseUser): ShopUser {
  const meta = (u.user_metadata ?? {}) as Record<string, unknown>;
  const pick = (key: string) =>
    typeof meta[key] === "string" && meta[key] ? (meta[key] as string) : null;
  return {
    name: pick("full_name") ?? pick("name") ?? u.email?.split("@")[0] ?? "Shopper",
    email: u.email ?? "",
    avatarUrl: pick("avatar_url") ?? pick("picture"),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<ShopUser | null>(null);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const supabaseListenerRef = useRef<{ unsubscribe: () => void } | null>(null);

  const supabaseConfigured = isSupabaseConfigured();

  // One-time cleanup: drop any legacy demo session left in the browser
  // from before the demo account was removed (deferred, as elsewhere).
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        localStorage.removeItem(AUTH_KEY);
      } catch {
        /* storage unavailable */
      }
    }, 0);
    return () => clearTimeout(t);
  }, []);

  // Supabase session: pick up an existing session, then stay in sync via
  // onAuthStateChange. No-op entirely when Supabase is not configured.
  useEffect(() => {
    const t = setTimeout(() => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;
      supabase.auth
        .getSession()
        .then(({ data }) => {
          if (data.session?.user) setUser(toShopUser(data.session.user));
        })
        .catch(() => {
          /* auth unavailable */
        });
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user ? toShopUser(session.user) : null);
      });
      supabaseListenerRef.current = data.subscription;
    }, 0);
    return () => {
      clearTimeout(t);
      supabaseListenerRef.current?.unsubscribe();
      supabaseListenerRef.current = null;
    };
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
    setUser(null);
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
