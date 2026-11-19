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
  // True while the open modal owns a history entry (see open/close below).
  const modalPushedRef = useRef(false);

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

  const openLoginModal = useCallback(() => {
    setLoginModalOpen(true);
    // Own a history entry so the browser/phone back button closes the
    // popup instead of leaving the page.
    if (!modalPushedRef.current) {
      try {
        window.history.pushState({ shopStrikeLoginModal: true }, "");
        modalPushedRef.current = true;
      } catch {
        /* history unavailable */
      }
    }
  }, []);

  const closeLoginModal = useCallback(() => {
    setLoginModalOpen(false);
    // Give back the entry we pushed, so a later back press goes to the
    // real previous page. The popstate this fires is a no-op (ref cleared).
    if (modalPushedRef.current) {
      modalPushedRef.current = false;
      try {
        window.history.back();
      } catch {
        /* history unavailable */
      }
    }
  }, []);

  // Back button while the popup is open: close the popup, stay on the page.
  useEffect(() => {
    const onPopState = () => {
      if (!modalPushedRef.current) return;
      modalPushedRef.current = false;
      setLoginModalOpen(false);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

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
