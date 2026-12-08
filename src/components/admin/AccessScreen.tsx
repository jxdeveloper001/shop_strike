"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { AdminButton } from "./ui";

/**
 * Shown by the admin layout when there is no master-admin session:
 * either nobody is signed in, or the signed-in Google account is not
 * the master admin. Signing in happens through the existing Google
 * OAuth flow — there is no separate admin login.
 */
export function AccessScreen() {
  const { signInWithGoogle, supabaseConfigured } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function signIn() {
    setError(null);
    setBusy(true);
    const res = await signInWithGoogle();
    setBusy(false);
    if (!res.configured) {
      setError("Google sign-in is not configured for this store yet.");
    } else if (res.error) {
      setError(res.error);
    }
    // On success Supabase redirects to /auth/callback, so nothing more to do here.
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4 py-10">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-line sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-cream-deep text-cocoa">
          <Lock className="h-7 w-7" />
        </div>
        <div className="mt-5 flex items-center justify-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-chocolate font-display text-sm font-bold text-white">
            SS
          </span>
          <span className="font-display text-lg font-bold tracking-wide text-chocolate">
            SHOP STRIKE
          </span>
        </div>
        <h1 className="mt-4 font-display text-2xl font-semibold text-chocolate">
          Master Admin
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          This area is for the store owner only. Sign in with the master admin
          Google account to manage products, categories, banners and the
          website. Other accounts stay regular customers.
        </p>
        <p className="mt-3 rounded-xl bg-cream px-3 py-2 text-[13px] font-medium text-chocolate">
          Master admin: junayedhossain.pro@gmail.com
        </p>
        <div className="mt-6">
          <AdminButton
            onClick={signIn}
            disabled={busy || !supabaseConfigured}
            className="w-full"
          >
            {busy ? "Redirecting…" : "Sign in with Google"}
          </AdminButton>
        </div>
        {!supabaseConfigured ? (
          <p className="mt-3 text-xs text-[#A33327]">
            Google sign-in is not configured — check the Supabase settings.
          </p>
        ) : null}
        {error ? (
          <p className="mt-3 rounded-xl bg-[#A33327]/8 px-3 py-2 text-[13px] font-medium text-[#A33327]">
            {error}
          </p>
        ) : null}
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-cocoa transition hover:text-chocolate"
        >
          <ArrowLeft className="h-4 w-4" /> Back to store
        </Link>
      </div>
    </div>
  );
}
