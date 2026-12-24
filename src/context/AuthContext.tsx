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
import {
  humanAuthError,
  parseIdentifier,
  upsertProfile,
} from "@/lib/supabase/auth-helpers";

/**
 * Signed-in user — a real Supabase Auth account: Google, or
 * email/phone + password. There is no demo account anymore.
 */
export type ShopUser = {
  name: string;
  email: string;
  avatarUrl?: string | null;
  /** E.164 phone when the account has one (phone sign-up or profile). */
  phone?: string | null;
  /** YYYY-MM-DD birthday from sign-up metadata, when provided. */
  birthday?: string | null;
};

/** Result of an email/phone sign-in or sign-up attempt. */
export type AuthResult = {
  ok: boolean;
  /** Human, specific error message when ok is false. */
  error?: string;
  /**
   * Sign-up succeeded but Supabase requires email confirmation before
   * a session exists — the UI shows the "check your email" state.
   */
  needsEmailConfirmation?: boolean;
  /** The identifier was an email (vs phone) — tunes UI copy. */
  isEmail?: boolean;
};

type AuthContextValue = {
  user: ShopUser | null;
  /** True once NEXT_PUBLIC_SUPABASE_URL + ANON_KEY are set. */
  supabaseConfigured: boolean;
  signInWithGoogle: () => Promise<{ configured: boolean; error?: string }>;
  /** Email-or-phone + password sign-in (real Supabase phone auth). */
  signInWithPassword: (identifier: string, password: string) => Promise<AuthResult>;
  /** Sign up with full name, email-or-phone, birthday and password. */
  signUpWithPassword: (input: {
    fullName: string;
    identifier: string;
    birthday: string;
    password: string;
  }) => Promise<AuthResult>;
  /** Send a password-reset email (email accounts only). */
  sendPasswordReset: (email: string) => Promise<AuthResult>;
  /** Resend the sign-up confirmation email. */
  resendConfirmation: (email: string) => Promise<AuthResult>;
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
    name:
      pick("full_name") ??
      pick("name") ??
      u.email?.split("@")[0] ??
      u.phone ??
      "Shopper",
    email: u.email ?? "",
    avatarUrl: pick("avatar_url") ?? pick("picture"),
    phone: u.phone ?? pick("phone"),
    birthday: pick("birthday"),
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

  const signInWithPassword = useCallback(
    async (identifier: string, password: string): Promise<AuthResult> => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        return { ok: false, error: "Sign-in isn't connected yet — please try again later." };
      }
      const id = parseIdentifier(identifier);
      if (!id) {
        return { ok: false, error: "Enter a valid email address or phone number." };
      }
      const { data, error } =
        id.kind === "email"
          ? await supabase.auth.signInWithPassword({ email: id.email, password })
          : await supabase.auth.signInWithPassword({ phone: id.phone, password });
      if (error) {
        return { ok: false, isEmail: id.kind === "email", error: humanAuthError(error, "signin") };
      }
      if (data.user) {
        setUser(toShopUser(data.user));
        // Keep the profiles row in step (best-effort, never blocks).
        void upsertProfile(supabase, data.user, {});
      }
      return { ok: true, isEmail: id.kind === "email" };
    },
    [],
  );

  const signUpWithPassword = useCallback(
    async (input: {
      fullName: string;
      identifier: string;
      birthday: string;
      password: string;
    }): Promise<AuthResult> => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        return { ok: false, error: "Sign-up isn't connected yet — please try again later." };
      }
      const id = parseIdentifier(input.identifier);
      if (!id) {
        return { ok: false, error: "Enter a valid email address or phone number." };
      }
      const metadata = {
        full_name: input.fullName.trim(),
        birthday: input.birthday,
        ...(id.kind === "phone" ? { phone: id.phone } : {}),
      };
      const { data, error } =
        id.kind === "email"
          ? await supabase.auth.signUp({
              email: id.email,
              password: input.password,
              options: {
                data: metadata,
                emailRedirectTo: `${window.location.origin}/auth/callback`,
              },
            })
          : await supabase.auth.signUp({
              phone: id.phone,
              password: input.password,
              options: { data: metadata },
            });
      if (error) {
        return { ok: false, isEmail: id.kind === "email", error: humanAuthError(error, "signup") };
      }
      // Supabase returns a user with no identities when the email is
      // already registered (it hides this to prevent enumeration) —
      // point the shopper at sign-in instead of a fake success.
      if (data.user && (data.user.identities?.length ?? 0) === 0) {
        return {
          ok: false,
          isEmail: id.kind === "email",
          error:
            "An account with this email or phone already exists. Try signing in instead — or use “Forgot password?” if you've forgotten it.",
        };
      }
      if (data.session && data.user) {
        setUser(toShopUser(data.user));
        void upsertProfile(supabase, data.user, {
          fullName: metadata.full_name,
          phone: id.kind === "phone" ? id.phone : null,
          birthday: input.birthday,
        });
        return { ok: true, isEmail: id.kind === "email" };
      }
      // No session: email confirmation (or phone OTP, once an SMS
      // provider exists) must complete before sign-in.
      return {
        ok: true,
        isEmail: id.kind === "email",
        needsEmailConfirmation: id.kind === "email",
      };
    },
    [],
  );

  const sendPasswordReset = useCallback(
    async (email: string): Promise<AuthResult> => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        return { ok: false, error: "Password reset isn't connected yet — please try again later." };
      }
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
        redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
      });
      if (error) return { ok: false, isEmail: true, error: humanAuthError(error, "reset") };
      return { ok: true, isEmail: true };
    },
    [],
  );

  const resendConfirmation = useCallback(
    async (email: string): Promise<AuthResult> => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        return { ok: false, error: "Sign-in isn't connected yet — please try again later." };
      }
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: email.trim().toLowerCase(),
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });
      if (error) return { ok: false, isEmail: true, error: humanAuthError(error, "resend") };
      return { ok: true, isEmail: true };
    },
    [],
  );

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
        signInWithPassword,
        signUpWithPassword,
        sendPasswordReset,
        resendConfirmation,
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
