"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import {
  Cake,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  MailCheck,
  User,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  parseIdentifier,
  validateBirthday,
  validatePassword,
} from "@/lib/supabase/auth-helpers";

export function GoogleG() {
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

type View = "signin" | "signup" | "forgot" | "confirm-email" | "reset-sent";

type FieldErrors = Partial<
  Record<"fullName" | "identifier" | "birthday" | "password", string>
>;

const inputClass =
  "w-full rounded-full border border-line bg-white py-3 pr-11 pl-11 text-sm text-ink placeholder:text-muted focus:border-cocoa focus:ring-2 focus:ring-tan/40 focus:outline-none disabled:opacity-60";
const inputErrorClass =
  "w-full rounded-full border border-red-300 bg-white py-3 pr-11 pl-11 text-sm text-ink placeholder:text-muted focus:border-red-400 focus:ring-2 focus:ring-red-200 focus:outline-none disabled:opacity-60";

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-ink">{label}</label>
      {children}
      {error && (
        <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

function Notice({ tone, children }: { tone: "error" | "info" | "success"; children: ReactNode }) {
  const styles = {
    error: "bg-red-50 text-red-700 ring-red-200",
    info: "bg-[#FFF8E1] text-[#7A5A12] ring-[#F0D9A0]",
    success: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  } as const;
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-[5px] px-4 py-3 text-sm leading-relaxed ring-1 ${styles[tone]}`}
    >
      {children}
    </p>
  );
}

/**
 * The Shop Strike auth experience, shared by the login modal and the
 * /login page: Sign In / Sign Up tabs (email-or-phone + password,
 * Google as a secondary option), forgot-password, and the honest
 * "confirm your email" state when Supabase requires verification.
 *
 * `onAuthenticated` fires after a successful sign-in/sign-up that
 * produced a session (the modal closes; the page redirects).
 */
export default function AuthForm({
  onAuthenticated,
  initialView = "signin",
}: {
  onAuthenticated?: () => void;
  initialView?: "signin" | "signup";
}) {
  const {
    signInWithGoogle,
    signInWithPassword,
    signUpWithPassword,
    sendPasswordReset,
    resendConfirmation,
  } = useAuth();

  const [view, setView] = useState<View>(initialView);
  const [fullName, setFullName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [birthday, setBirthday] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [notice, setNotice] = useState<{ tone: "error" | "info" | "success"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [resent, setResent] = useState(false);

  const switchView = (next: View) => {
    setView(next);
    setFieldErrors({});
    setNotice(null);
    setResent(false);
  };

  const validate = (forView: View): boolean => {
    const errors: FieldErrors = {};
    if (forView === "signup" && fullName.trim().length < 2) {
      errors.fullName = "Please enter your full name.";
    }
    const id = parseIdentifier(identifier);
    if (!identifier.trim()) {
      errors.identifier = "Enter your email address or phone number.";
    } else if (!id) {
      errors.identifier =
        "That doesn't look like a valid email or phone number (e.g. you@example.com or 01XXXXXXXXX).";
    }
    if (forView === "signup") {
      const b = validateBirthday(birthday);
      if (b) errors.birthday = b;
    }
    if (forView !== "forgot") {
      if (!password) errors.password = "Please enter your password.";
      else if (forView === "signup") {
        const p = validatePassword(password);
        if (p) errors.password = p;
      }
    }
    if (forView === "forgot" && id && id.kind === "phone") {
      errors.identifier =
        "Password reset by email needs your email address — phone reset isn't available yet.";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setNotice(null);
    if (!validate(view)) return;
    setBusy(true);
    try {
      if (view === "signin") {
        const result = await signInWithPassword(identifier, password);
        if (!result.ok) {
          setNotice({ tone: "error", text: result.error ?? "Sign-in failed." });
          return;
        }
        onAuthenticated?.();
      } else if (view === "signup") {
        const result = await signUpWithPassword({
          fullName,
          identifier,
          birthday,
          password,
        });
        if (!result.ok) {
          setNotice({ tone: "error", text: result.error ?? "Sign-up failed." });
          return;
        }
        if (result.needsEmailConfirmation) {
          setView("confirm-email");
          return;
        }
        onAuthenticated?.();
      } else if (view === "forgot") {
        const result = await sendPasswordReset(identifier);
        if (!result.ok) {
          setNotice({ tone: "error", text: result.error ?? "Couldn't send the reset email." });
          return;
        }
        setView("reset-sent");
      }
    } finally {
      setBusy(false);
    }
  };

  const googleClick = async () => {
    setGoogleBusy(true);
    setNotice(null);
    const result = await signInWithGoogle();
    // A successful sign-in redirects the browser to Google, so this
    // only runs when Supabase is not configured or the call failed.
    if (!result.configured) {
      setGoogleBusy(false);
      setNotice({
        tone: "info",
        text: "Google sign-in isn't connected yet — please use email or phone above.",
      });
      return;
    }
    if (result.error) {
      setGoogleBusy(false);
      setNotice({ tone: "error", text: `Google sign-in failed: ${result.error}` });
    }
  };

  const resend = async () => {
    setBusy(true);
    const result = await resendConfirmation(identifier);
    setBusy(false);
    if (result.ok) {
      setResent(true);
      setNotice(null);
    } else {
      setNotice({ tone: "error", text: result.error ?? "Couldn't resend the email." });
    }
  };


  if (view === "confirm-email" || view === "reset-sent") {
    const isConfirm = view === "confirm-email";
    return (
      <div className="mt-6 flex flex-col items-center text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-cream-deep text-chocolate">
          <MailCheck className="h-7 w-7" />
        </span>
        <h3 className="mt-4 text-lg font-semibold text-ink">
          {isConfirm ? "Check your email" : "Reset link sent"}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {isConfirm ? (
            <>
              We sent a confirmation link to{" "}
              <span className="font-semibold text-ink">{identifier.trim()}</span>.
              Tap it to verify your account, then sign in. It can take a
              minute — check spam/promotions too.
            </>
          ) : (
            <>
              If an account exists for{" "}
              <span className="font-semibold text-ink">{identifier.trim()}</span>,
              a password-reset link is on its way. Tap it to choose a new
              password.
            </>
          )}
        </p>
        {notice && (
          <div className="mt-4 w-full text-left">
            <Notice tone={notice.tone}>{notice.text}</Notice>
          </div>
        )}
        {isConfirm &&
          (resent ? (
            <p className="mt-4 text-sm font-medium text-emerald-700">
              Confirmation email sent again ✓
            </p>
          ) : (
            <button
              type="button"
              onClick={resend}
              disabled={busy}
              className="mt-4 text-sm font-semibold text-chocolate underline-offset-2 hover:underline disabled:opacity-60"
            >
              {busy ? "Sending…" : "Didn't get it? Resend confirmation email"}
            </button>
          ))}
        <button
          type="button"
          onClick={() => switchView("signin")}
          className="mt-6 w-full rounded-full bg-chocolate py-3.5 text-sm font-semibold text-cream transition hover:bg-chocolate-soft"
        >
          Back to sign in
        </button>
      </div>
    );
  }

  const isSignup = view === "signup";
  const isForgot = view === "forgot";

  return (
    <div className="mt-6">
      {!isForgot && (
        <div
          role="tablist"
          aria-label="Sign in or create account"
          className="mb-6 grid grid-cols-2 rounded-full bg-cream-deep p-1"
        >
          {(
            [
              { key: "signin", label: "Sign In" },
              { key: "signup", label: "Sign Up" },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={view === t.key}
              onClick={() => switchView(t.key)}
              className={`rounded-full py-2.5 text-sm font-semibold transition ${
                view === t.key
                  ? "bg-chocolate text-cream shadow-sm"
                  : "text-chocolate hover:bg-cream"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {isForgot && (
        <div className="mb-5">
          <h3 className="text-lg font-semibold text-ink">Forgot your password?</h3>
          <p className="mt-1 text-sm text-muted">
            Enter the email you signed up with and we&apos;ll send you a link
            to set a new password.
          </p>
        </div>
      )}

      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        {isSignup && (
          <Field label="Full Name" error={fieldErrors.fullName}>
            <div className="relative">
              <User className="pointer-events-none absolute top-1/2 left-4 h-4.5 w-4.5 -translate-y-1/2 text-muted" />
              <input
                type="text"
                autoComplete="name"
                placeholder="Your full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                disabled={busy}
                className={fieldErrors.fullName ? inputErrorClass : inputClass}
              />
            </div>
          </Field>
        )}

        <Field label="Email or Phone Number" error={fieldErrors.identifier}>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-4 h-4.5 w-4.5 -translate-y-1/2 text-muted" />
            <input
              type="text"
              inputMode="email"
              autoComplete="username"
              placeholder="you@example.com or 01XXXXXXXXX"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              disabled={busy}
              className={fieldErrors.identifier ? inputErrorClass : inputClass}
            />
          </div>
        </Field>

        {isSignup && (
          <Field label="Birthday" error={fieldErrors.birthday}>
            <div className="relative">
              <Cake className="pointer-events-none absolute top-1/2 left-4 h-4.5 w-4.5 -translate-y-1/2 text-muted" />
              <input
                type="date"
                autoComplete="bday"
                value={birthday}
                onChange={(e) => setBirthday(e.target.value)}
                disabled={busy}
                className={fieldErrors.birthday ? inputErrorClass : inputClass}
              />
            </div>
          </Field>
        )}

        {!isForgot && (
          <Field label="Password" error={fieldErrors.password}>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-4 h-4.5 w-4.5 -translate-y-1/2 text-muted" />
              <input
                type={showPassword ? "text" : "password"}
                autoComplete={isSignup ? "new-password" : "current-password"}
                placeholder={isSignup ? "At least 8 characters, letter + number" : "Your password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={busy}
                className={fieldErrors.password ? inputErrorClass : inputClass}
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
          </Field>
        )}

        {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}

        <button
          type="submit"
          disabled={busy || googleBusy}
          className="mt-1 flex w-full items-center justify-center gap-2 rounded-full bg-chocolate py-3.5 text-sm font-semibold text-cream shadow-sm transition hover:bg-chocolate-soft disabled:opacity-70"
        >
          {busy && <Loader2 className="h-4.5 w-4.5 animate-spin" />}
          {busy
            ? isForgot
              ? "Sending reset link…"
              : isSignup
                ? "Creating your account…"
                : "Signing you in…"
            : isForgot
              ? "Send reset link"
              : isSignup
                ? "Create Account"
                : "Sign In"}
        </button>

        {!isForgot && !isSignup && (
          <button
            type="button"
            onClick={() => switchView("forgot")}
            className="self-center text-sm font-medium text-chocolate underline-offset-2 hover:underline"
          >
            Forgot password?
          </button>
        )}
        {isForgot && (
          <button
            type="button"
            onClick={() => switchView("signin")}
            className="self-center text-sm font-medium text-chocolate underline-offset-2 hover:underline"
          >
            ← Back to sign in
          </button>
        )}
      </form>

      {!isForgot && (
        <>
          <div className="my-6 flex items-center gap-3" aria-hidden="true">
            <span className="h-px flex-1 bg-line" />
            <span className="text-xs font-medium tracking-wide text-muted uppercase">or</span>
            <span className="h-px flex-1 bg-line" />
          </div>
          <button
            type="button"
            onClick={googleClick}
            disabled={busy || googleBusy}
            className="flex w-full items-center justify-center gap-3 rounded-full border border-line bg-white py-3.5 text-sm font-semibold text-ink shadow-sm transition hover:bg-cream disabled:opacity-70"
          >
            {googleBusy ? (
              <Loader2 className="h-5 w-5 animate-spin text-chocolate" />
            ) : (
              <GoogleG />
            )}
            Continue with Google
          </button>
        </>
      )}
    </div>
  );
}
