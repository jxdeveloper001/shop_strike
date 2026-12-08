"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { Icon } from "@iconify/react";
import { formatBDT } from "@/data/products";
import { useCatalog, catalogSearch } from "@/context/CatalogContext";

/**
 * Mobile-only search overlay: dark blurry backdrop, autofocused input,
 * same live search behaviour as the desktop bar.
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
  const inputRef = useRef<HTMLInputElement>(null);

  const results = query.trim() ? catalogSearch(catalog, query).slice(0, 6) : [];

  useEffect(() => {
    if (!open) return;
    // Clear the previous query when the overlay opens (deferred so it is
    // not a synchronous setState-in-effect).
    const clear = setTimeout(() => setQuery(""), 0);
    const t = setTimeout(() => inputRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(clear);
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const submitSearch = () => {
    if (!query.trim()) return;
    onClose();
    router.push(`/shop?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm md:hidden"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Search products"
        >
          <motion.div
            initial={{ y: -16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -16, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="mx-4 mt-20 overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 px-4 py-3">
              <Icon icon="solar:magnifer-linear" width={20} height={20} className="shrink-0 text-muted" />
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
                className="min-w-0 flex-1 text-sm text-ink placeholder:text-muted focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="shrink-0 rounded-full p-1.5 text-chocolate transition hover:bg-cream-deep"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {query.trim() && (
              <div className="max-h-[55vh] overflow-y-auto border-t border-line">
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
                            src={p.images[0]}
                            alt={p.name}
                            width={48}
                            height={48}
                            className="h-12 w-12 rounded-xl object-cover"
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
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
