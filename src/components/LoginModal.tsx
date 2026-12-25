"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import AuthForm from "@/components/AuthForm";

/**
 * Guest-gate / sign-in popup. Browsing is free; cart, wishlist,
 * Buy Now and checkout open this. Sign In / Sign Up with
 * email-or-phone + password, Google as a secondary option.
 * The AuthForm remounts on every open (keyed by loginModalOpen via
 * AnimatePresence), so stale errors/fields never linger.
 */
export default function LoginModal() {
  const { loginModalOpen, closeLoginModal } = useAuth();

  useEffect(() => {
    if (!loginModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLoginModal();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [loginModalOpen, closeLoginModal]);

  // Lock body scroll while the sheet is open (mobile especially).
  useEffect(() => {
    if (!loginModalOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [loginModalOpen]);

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
            className="relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-6 pb-8 sm:rounded-[5px] sm:p-8"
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
              Welcome to Shop Strike
            </h2>
            <p className="mt-1 text-center text-sm text-muted">
              Sign in to add to cart, save to your wishlist, and place
              orders. Browsing is free — no account needed to explore.
            </p>

            <AuthForm onAuthenticated={closeLoginModal} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
