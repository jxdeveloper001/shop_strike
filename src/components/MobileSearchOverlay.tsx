"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import Image from "@/components/SmartImage";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Search, X } from "lucide-react";
import { formatBDT } from "@/lib/format";
import { useCatalog, catalogSearch } from "@/context/CatalogContext";

/**
 * Mobile search shutter (2026-12-24): tapping search (header icon or
 * the bottom-nav Search tab — both render this component) lowers a
 * full-width panel over the header like a mechanical roller shutter:
 * it travels top-to-bottom on a stiff spring with a small settle,
 * horizontal slat grooves across the panel, and a weighted bottom
 * roller bar with a gold edge. Closing rolls it back up the same way.
 * Transform-only animation, so it stays smooth and light.
 * Search behaviour/results are the same live catalog search as the
 * desktop bar.
 */
export default function MobileSearchOverlay({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const catalog = useCatalog();
  const { categories } = catalog;
  const [query, setQuery] = useState("");
  // Portaled to <body> so the shutter covers the sticky header AND the
  // bottom nav no matter which of them opened it (the header's own
  // stacking context would otherwise trap it underneath the nav).
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(t);
  }, []);
  const inputRef = useRef<HTMLInputElement>(null);
  const reduceMotion = useReducedMotion();

  const results = query.trim() ? catalogSearch(catalog, query).slice(0, 6) : [];

  useEffect(() => {
    if (!open) return;
    // Clear the previous query when the shutter opens (deferred so it
    // is not a synchronous setState-in-effect).
    const clear = setTimeout(() => setQuery(""), 0);
    // Focus once the shutter has mostly landed, so the keyboard does
    // not resize the viewport mid-travel.
    const t = setTimeout(() => inputRef.current?.focus(), reduceMotion ? 60 : 420);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(clear);
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose, reduceMotion]);

  const submitSearch = () => {
    if (!query.trim()) return;
    onClose();
    router.push(`/shop?q=${encodeURIComponent(query.trim())}`);
  };

  // Stiff spring = mechanical travel with a tiny settle at the bottom,
  // never a fade. Reduced motion gets an instant open/close.
  const shutterTransition = reduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 300, damping: 34, mass: 0.9 };

  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[70] md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Search products"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.25 }}
            className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            data-shutter-panel
            initial={{ y: "-102%" }}
            animate={{ y: 0 }}
            exit={{ y: "-102%" }}
            transition={shutterTransition}
            className="absolute inset-x-0 top-0 overflow-hidden rounded-b-[26px] bg-cream shadow-[0_30px_60px_-24px_rgba(59,35,20,0.65)] will-change-transform"
          >
            {/* Slat grooves: fine horizontal seams across the shutter. */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.55]"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(to bottom, transparent 0, transparent 15px, rgba(59,35,20,0.055) 15px, rgba(59,35,20,0.055) 16px)",
              }}
            />
            <div className="relative px-4 pt-[max(14px,env(safe-area-inset-top))] pb-4">
              <div className="flex items-center gap-2">
                <div className="flex min-w-0 flex-1 items-center gap-2.5 rounded-full border border-line bg-white py-3 pr-4 pl-4 shadow-sm focus-within:border-cocoa focus-within:ring-2 focus-within:ring-tan/40">
                  <Search
                    aria-hidden="true"
                    className="h-5 w-5 shrink-0 text-muted"
                    strokeWidth={1.8}
                  />
                  <input
                    ref={inputRef}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") submitSearch();
                    }}
                    type="search"
                    placeholder="Search shoes, bags, wallets…"
                    aria-label="Search products"
                    className="min-w-0 flex-1 bg-transparent text-[15px] text-ink placeholder:text-muted focus:outline-none"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      aria-label="Clear search"
                      className="shrink-0 rounded-full bg-cream-deep p-1 text-chocolate transition hover:bg-sand"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close search"
                  className="shrink-0 rounded-full border border-line bg-white p-3 text-chocolate shadow-sm transition hover:bg-cream-deep active:scale-95"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {query.trim() ? (
                <div className="mt-3 max-h-[58vh] overflow-y-auto rounded-[5px] border border-line bg-white">
                  {results.length === 0 ? (
                    <p className="px-4 py-6 text-center text-sm text-muted">
                      No products found for “{query.trim()}”.
                    </p>
                  ) : (
                    <ul>
                      {results.map((p) => (
                        <li key={p.id}>
                          <Link
                            href={`/product/${p.id}`}
                            onClick={onClose}
                            className="flex items-center gap-3 px-3 py-2.5 transition hover:bg-cream"
                          >
                            <Image
                              cdnWidth={96}
                              src={p.images[0]}
                              alt={p.name}
                              width={48}
                              height={48}
                              className="h-12 w-12 rounded-[5px] object-cover"
                            />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium text-ink">
                                {p.name}
                              </span>
                              <span className="block text-xs text-muted">
                                {categories.find((c) => c.slug === p.category)?.name}
                              </span>
                            </span>
                            <span className="text-sm font-semibold text-chocolate">
                              {formatBDT(p.price)}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                  <button
                    type="button"
                    onClick={submitSearch}
                    className="w-full border-t border-line bg-cream px-4 py-2.5 text-center text-sm font-medium text-chocolate transition hover:bg-cream-deep"
                  >
                    See all results for “{query.trim()}”
                  </button>
                </div>
              ) : (
                <div className="mt-4">
                  <p className="text-[11px] font-semibold tracking-[0.16em] text-muted uppercase">
                    Browse
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {categories.map((c) => (
                      <Link
                        key={c.slug}
                        href={`/category/${c.slug}`}
                        onClick={onClose}
                        className="rounded-full border border-line bg-white px-3.5 py-2 text-[13px] font-medium text-chocolate shadow-sm transition hover:border-tan hover:bg-cream-deep active:scale-95"
                      >
                        {c.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
            {/* Weighted roller bar along the shutter's bottom edge. */}
            <div aria-hidden="true" className="relative">
              <div className="h-[7px] bg-gradient-to-b from-cocoa via-chocolate to-chocolate-soft" />
              <div className="h-[2px] bg-gradient-to-r from-transparent via-gold to-transparent" />
              <div className="absolute top-1/2 left-1/2 h-[3px] w-14 -translate-x-1/2 -translate-y-1/2 rounded-full bg-tan/90" />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
