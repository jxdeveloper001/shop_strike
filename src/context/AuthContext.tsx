"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type DemoUser = {
  name: string;
  email: string;
  demo: true;
};

type AuthContextValue = {
  user: DemoUser | null;
  loginDemo: () => void;
  logout: () => void;
  loginModalOpen: boolean;
  openLoginModal: () => void;
  closeLoginModal: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const AUTH_KEY = "shop-strike-auth";

const DEMO_USER: DemoUser = {
  name: "Demo Shopper",
  email: "demo@shopstrike.local",
  demo: true,
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<DemoUser | null>(null);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  // Hydration guard: the persist effect must not run before the initial
  // load has read localStorage, or it would delete the saved session.
  const [hydrated, setHydrated] = useState(false);

  // Hydration-safe: server renders logged-out, client loads persisted
  // demo session after mount (deferred so it is not a synchronous
  // setState-in-effect).
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const raw = localStorage.getItem(AUTH_KEY);
        if (raw) setUser(JSON.parse(raw) as DemoUser);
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
      if (user) localStorage.setItem(AUTH_KEY, JSON.stringify(user));
      else localStorage.removeItem(AUTH_KEY);
    } catch {
      /* storage unavailable */
    }
  }, [user, hydrated]);

  const loginDemo = useCallback(() => {
    setUser(DEMO_USER);
    setLoginModalOpen(false);
  }, []);

  const logout = useCallback(() => setUser(null), []);

  const openLoginModal = useCallback(() => setLoginModalOpen(true), []);
  const closeLoginModal = useCallback(() => setLoginModalOpen(false), []);

  return (
    <AuthContext.Provider
      value={{ user, loginDemo, logout, loginModalOpen, openLoginModal, closeLoginModal }}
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
