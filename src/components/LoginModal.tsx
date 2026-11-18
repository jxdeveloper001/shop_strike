"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";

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

export default function LoginModal() {
  const { loginModalOpen, closeLoginModal, loginDemo, signInWithGoogle } = useAuth();
  const { showToast } = useStore();
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!loginModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLoginModal();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [loginModalOpen, closeLoginModal]);

  // Reset the form when the modal closes (deferred, as in StoreContext).
  useEffect(() => {
    if (loginModalOpen) return;
    const t = setTimeout(() => {
      setNotice("");
      setLoading(false);
    }, 0);
    return () => clearTimeout(t);
  }, [loginModalOpen]);

  const googleClick = async () => {
    setLoading(true);
    setNotice("");
    const result = await signInWithGoogle();
    // A successful sign-in redirects the browser to Google, so this
    // only runs when Supabase is not configured or the call failed.
    if (!result.configured) {
      setLoading(false);
      setNotice(
        "Google sign-in isn't connected yet — it will be added in a later phase.",
      );
      return;
    }
    if (result.error) {
      setLoading(false);
      setNotice(`Google sign-in failed: ${result.error}`);
    }
  };

  const demoClick = () => {
    loginDemo();
    showToast("Signed in as Demo Shopper");
  };

  return (
    <AnimatePresence>
      {loginModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          onClick={closeLoginModal}
          role="dialog"
          aria-modal="true"
          aria-label="Sign in to Shop Strike"
        >
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: "spring", damping: 26, stiffness: 300 }}
            className="relative w-full max-w-md rounded-t-3xl bg-white p-8 sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeLoginModal}
              aria-label="Close sign in"
              className="absolute top-4 right-4 rounded-full p-2 text-chocolate transition hover:bg-cream-deep"
            >
              <X className="h-5 w-5" />
            </button>

            <p className="text-center font-display text-xl font-bold tracking-wide text-chocolate">
              SHOP STRIKE
            </p>
            <h2 className="mt-3 text-center text-xl font-semibold text-ink">
              Sign in to Shop Strike
            </h2>
            <p className="mt-1 text-center text-sm text-muted">
              Sign in to add items to your cart and save your wishlist.
            </p>

            <button
              type="button"
              onClick={googleClick}
              disabled={loading}
              className="mt-6 flex w-full items-center justify-center gap-3 rounded-full border border-line bg-white py-3.5 text-sm font-semibold text-ink shadow-sm transition hover:bg-cream disabled:opacity-70"
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin text-chocolate" />
              ) : (
                <GoogleG />
              )}
              Continue with Google
            </button>

            {notice && (
              <p
                role="status"
                className="mt-4 rounded-xl bg-[#FFF8E1] px-4 py-3 text-sm leading-relaxed text-[#7A5A12] ring-1 ring-[#F0D9A0]"
              >
                {notice}
              </p>
            )}

            <div className="my-5 flex items-center gap-3 text-xs text-muted">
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
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
