"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthForm from "@/components/AuthForm";

// Sign In / Sign Up with email-or-phone + password; Google stays as a
// secondary option (existing accounts and the master admin use it).
// Browsing, cart and wishlist work automatically as a guest until the
// guest gate asks for an account.
export default function LoginPage() {
  const router = useRouter();
  const [notice, setNotice] = useState("");

  // A failed OAuth / email-confirmation callback redirects back here
  // with ?error=... — show it above the form (deferred, as elsewhere).
  useEffect(() => {
    const t = setTimeout(() => {
      if (new URLSearchParams(window.location.search).get("error") === "auth_callback_error") {
        setNotice(
          "That sign-in link didn't complete — it may have expired. Please sign in below, or request a fresh link.",
        );
      }
    }, 0);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-10 sm:px-6 sm:py-16">
      <div className="rounded-[5px] bg-white p-6 ring-1 ring-line sm:p-8">
        <p className="text-center font-display text-2xl font-bold tracking-wide text-chocolate">
          SHOP STRIKE
        </p>
        <h1 className="mt-4 text-center text-xl font-semibold text-ink">Welcome</h1>
        <p className="mt-1 text-center text-sm text-muted">
          Sign in to sync your cart and wishlist and track your orders.
        </p>

        {notice && (
          <p
            role="alert"
            className="mt-5 rounded-[5px] bg-[#FFF8E1] px-4 py-3 text-sm leading-relaxed text-[#7A5A12] ring-1 ring-[#F0D9A0]"
          >
            {notice}
          </p>
        )}

        <AuthForm onAuthenticated={() => router.push("/account")} />

        <p className="mt-6 text-center text-xs leading-relaxed text-muted">
          By continuing you agree to Shop Strike&apos;s Terms of Service and Privacy Policy.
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
