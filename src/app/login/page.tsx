"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

function GoogleG() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#FFC107"
        d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.5 6.1 29.5 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.5 6.1 29.5 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.4-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"
      />
    </svg>
  );
}

export default function LoginPage() {
  const [loading, setLoading] = useState<"google" | "email" | null>(null);
  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState("");
  const { loginDemo, signInWithGoogle } = useAuth();
  const router = useRouter();

  // A failed OAuth callback redirects back here with ?error=... — show
  // it in the existing notice box (deferred, as elsewhere in the app).
  useEffect(() => {
    const t = setTimeout(() => {
      if (new URLSearchParams(window.location.search).get("error") === "auth_callback_error") {
        setNotice("Google sign-in didn't complete — please try again.");
      }
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const demoClick = () => {
    loginDemo();
    router.push("/account");
  };

  const googleClick = async () => {
    setLoading("google");
    setNotice("");
    const result = await signInWithGoogle();
    // A successful sign-in redirects the browser to Google, so this
    // only runs when Supabase is not configured or the call failed.
    if (!result.configured) {
      setLoading(null);
      setNotice(
        "Google sign-in isn't connected yet — OAuth credentials will be added in the next phase. This page is integration-ready.",
      );
      return;
    }
    if (result.error) {
      setLoading(null);
      setNotice(`Google sign-in failed: ${result.error}`);
    }
  };

  const emailClick = () => {
    if (!email.trim()) {
      setNotice("Please enter your email address first.");
      return;
    }
    setLoading("email");
    setTimeout(() => {
      setLoading(null);
      setNotice(
        "Email sign-in isn't connected yet either — Google OAuth will be the sign-in method once credentials are added in the next phase.",
      );
    }, 900);
  };

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16 sm:px-6">
      <div className="rounded-3xl bg-white p-8 ring-1 ring-line">
        <p className="text-center font-display text-2xl font-bold tracking-wide text-chocolate">
          SHOP STRIKE
        </p>
        <h1 className="mt-4 text-center text-xl font-semibold text-ink">Welcome back</h1>
        <p className="mt-1 text-center text-sm text-muted">
          Sign in to track orders, save your wishlist and check out faster.
        </p>

        <button
          type="button"
          onClick={googleClick}
          disabled={loading !== null}
          className="mt-6 flex w-full items-center justify-center gap-3 rounded-full border border-line bg-white py-3.5 text-sm font-semibold text-ink shadow-sm transition hover:bg-cream disabled:opacity-70"
        >
          {loading === "google" ? (
            <Loader2 className="h-5 w-5 animate-spin text-chocolate" />
          ) : (
            <GoogleG />
          )}
          Continue with Google
        </button>

        <div className="my-6 flex items-center gap-3 text-xs text-muted">
          <span className="h-px flex-1 bg-line" />
          or continue with email
          <span className="h-px flex-1 bg-line" />
        </div>

        <label className="block">
          <span className="text-xs font-semibold tracking-wide text-muted uppercase">
            Email address
          </span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1 w-full rounded-xl border border-line bg-cream px-4 py-3 text-sm focus:border-cocoa focus:outline-none"
          />
        </label>
        <button
          type="button"
          onClick={emailClick}
          disabled={loading !== null}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-chocolate py-3.5 text-sm font-semibold text-white transition hover:bg-cocoa disabled:opacity-70"
        >
          {loading === "email" && <Loader2 className="h-4 w-4 animate-spin" />}
          Continue
        </button>

        {notice && (
          <p
            role="status"
            className="mt-5 rounded-xl bg-[#FFF8E1] px-4 py-3 text-sm leading-relaxed text-[#7A5A12] ring-1 ring-[#F0D9A0]"
          >
            {notice}
          </p>
        )}

        <div className="my-6 flex items-center gap-3 text-xs text-muted">
          <span className="h-px flex-1 bg-line" />
          or
          <span className="h-px flex-1 bg-line" />
        </div>

        <button
          type="button"
          onClick={demoClick}
          className="w-full rounded-full bg-chocolate py-3.5 text-sm font-semibold text-white transition hover:bg-cocoa"
        >
          Continue with demo account
        </button>
        <p className="mt-2 text-center text-xs leading-relaxed text-muted">
          Demo only — try the signed-in experience, no real account.
        </p>

        <p className="mt-6 text-center text-xs leading-relaxed text-muted">
          By continuing you agree to Shop Strike&apos;s Terms of Service and Privacy Policy.
          No account is created in this preview phase.
        </p>
      </div>
      <p className="mt-4 text-center text-sm text-muted">
        Just browsing?{" "}
        <Link href="/account" className="font-semibold text-chocolate hover:underline">
          View your guest account →
        </Link>
      </p>
    </div>
  );
}
