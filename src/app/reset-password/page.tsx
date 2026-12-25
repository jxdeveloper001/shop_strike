"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { humanAuthError, validatePassword } from "@/lib/supabase/auth-helpers";

/**
 * Landing page for the password-reset email link. The link goes
 * through /auth/callback?next=/reset-password, which exchanges the
 * recovery code for a session; here the shopper sets a new password
 * via supabase.auth.updateUser. Without a session (expired/used
 * link) we say so honestly and point back to sign-in.
 */
export default function ResetPasswordPage() {
  const router = useRouter();
  const [sessionState, setSessionState] = useState<"checking" | "ready" | "expired">("checking");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        setSessionState("expired");
        return;
      }
      supabase.auth
        .getSession()
        .then(({ data }) => setSessionState(data.session ? "ready" : "expired"))
        .catch(() => setSessionState("expired"));
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const weak = validatePassword(password);
    if (weak) {
      setError(weak);
      return;
    }
    if (password !== confirm) {
      setError("The two passwords don't match — please retype them.");
      return;
    }
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Password reset isn't connected yet — please try again later.");
      return;
    }
    setBusy(true);
    setError("");
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) {
      setError(humanAuthError(updateError, "reset"));
      return;
    }
    setDone(true);
    setTimeout(() => router.push("/account"), 1600);
  };

  const inputClass =
    "w-full rounded-full border border-line bg-white py-3 pr-11 pl-11 text-sm text-ink placeholder:text-muted focus:border-cocoa focus:ring-2 focus:ring-tan/40 focus:outline-none disabled:opacity-60";

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-10 sm:px-6 sm:py-16">
      <div className="rounded-[5px] bg-white p-6 ring-1 ring-line sm:p-8">
        <p className="text-center font-display text-2xl font-bold tracking-wide text-chocolate">
          SHOP STRIKE
        </p>

        {sessionState === "checking" && (
          <p className="mt-8 flex items-center justify-center gap-2 text-sm text-muted">
            <Loader2 className="h-4.5 w-4.5 animate-spin" /> Checking your reset link…
          </p>
        )}

        {sessionState === "expired" && (
          <div className="mt-6 text-center">
            <h1 className="text-xl font-semibold text-ink">This reset link has expired</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Reset links work once and expire after a while. Go back to
              sign in and tap “Forgot password?” to get a fresh one.
            </p>
            <Link
              href="/login"
              className="mt-6 block w-full rounded-full bg-chocolate py-3.5 text-sm font-semibold text-cream transition hover:bg-chocolate-soft"
            >
              Back to sign in
            </Link>
          </div>
        )}

        {sessionState === "ready" && done && (
          <div className="mt-6 flex flex-col items-center text-center">
            <CheckCircle2 className="h-12 w-12 text-emerald-600" />
            <h1 className="mt-4 text-xl font-semibold text-ink">Password updated</h1>
            <p className="mt-2 text-sm text-muted">
              You&apos;re signed in — taking you to your account…
            </p>
          </div>
        )}

        {sessionState === "ready" && !done && (
          <>
            <h1 className="mt-4 text-center text-xl font-semibold text-ink">
              Set a new password
            </h1>
            <p className="mt-1 text-center text-sm text-muted">
              Choose a password you haven&apos;t used here before.
            </p>
            <form onSubmit={submit} noValidate className="mt-6 flex flex-col gap-4">
              <div>
                <label htmlFor="new-password" className="mb-1.5 block text-sm font-medium text-ink">
                  New Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-4 h-4.5 w-4.5 -translate-y-1/2 text-muted" />
                  <input
                    id="new-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="At least 8 characters, letter + number"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={busy}
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1.5 text-muted transition hover:bg-cream-deep hover:text-chocolate"
                  >
                    {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                  </button>
                </div>
              </div>
              <div>
                <label htmlFor="confirm-password" className="mb-1.5 block text-sm font-medium text-ink">
                  Confirm New Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-4 h-4.5 w-4.5 -translate-y-1/2 text-muted" />
                  <input
                    id="confirm-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Type it again"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    disabled={busy}
                    className={inputClass}
                  />
                </div>
              </div>
              {error && (
                <p role="alert" className="rounded-[5px] bg-red-50 px-4 py-3 text-sm leading-relaxed text-red-700 ring-1 ring-red-200">
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={busy}
                className="mt-1 flex w-full items-center justify-center gap-2 rounded-full bg-chocolate py-3.5 text-sm font-semibold text-cream shadow-sm transition hover:bg-chocolate-soft disabled:opacity-70"
              >
                {busy && <Loader2 className="h-4.5 w-4.5 animate-spin" />}
                {busy ? "Updating password…" : "Update Password"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
