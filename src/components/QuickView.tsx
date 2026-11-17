"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Minus, Plus, X } from "lucide-react";
import { formatBDT, getProduct, type Product } from "@/data/products";
import { useStore } from "@/context/StoreContext";

function QuickViewBody({ product }: { product: Product }) {
  const { closeQuickView, addToCart, toggleWishlist, isWishlisted } = useStore();
  const [color, setColor] = useState(product.colors[0]?.name);
  const [size, setSize] = useState(product.sizes[0]);
  const [qty, setQty] = useState(1);

  return (
    <motion.div
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 40, opacity: 0 }}
      transition={{ type: "spring", damping: 26, stiffness: 300 }}
      className="relative grid max-h-[92vh] w-full max-w-3xl grid-cols-1 overflow-y-auto rounded-t-3xl bg-white sm:grid-cols-2 sm:rounded-3xl"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={closeQuickView}
        aria-label="Close quick view"
        className="absolute top-3 right-3 z-10 rounded-full bg-white/95 p-2 shadow ring-1 ring-line transition hover:scale-105"
      >
        <X className="h-4 w-4 text-chocolate" />
      </button>
      <div className="relative aspect-[4/5] bg-cream-deep sm:aspect-auto sm:min-h-[480px]">
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, 50vw"
          className="object-cover"
        />
      </div>
      <div className="flex flex-col p-6">
        <h3 className="font-display text-2xl font-semibold text-chocolate">{product.name}</h3>
        <p className="mt-1 text-sm text-muted">
          ★ {product.rating} · {product.reviews} reviews
        </p>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-xl font-bold text-chocolate">{formatBDT(product.price)}</span>
          {product.oldPrice && (
            <span className="text-sm text-muted line-through">
              {formatBDT(product.oldPrice)}
            </span>
          )}
        </div>
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink/80">
          {product.description}
        </p>

        <div className="mt-4">
          <span className="text-xs font-semibold tracking-wide text-muted uppercase">
            Colour — {color}
          </span>
          <div className="mt-2 flex gap-2">
            {product.colors.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => setColor(c.name)}
                aria-label={`Colour ${c.name}`}
                aria-pressed={color === c.name}
                className={`h-8 w-8 rounded-full ring-2 ring-offset-2 transition ${
                  color === c.name ? "ring-chocolate" : "ring-line"
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        </div>

        {product.sizes.length > 1 && (
          <div className="mt-4">
            <span className="text-xs font-semibold tracking-wide text-muted uppercase">
              Size — {size}
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(s)}
                  aria-pressed={size === s}
                  className={`rounded-full px-3.5 py-1.5 text-sm font-medium ring-1 transition ${
                    size === s
                      ? "bg-chocolate text-white ring-chocolate"
                      : "bg-white text-ink ring-line hover:ring-cocoa"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-5 flex items-center gap-3">
          <div className="flex items-center rounded-full ring-1 ring-line">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="p-2.5 text-chocolate"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-8 text-center text-sm font-semibold">{qty}</span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => setQty((q) => Math.min(9, q + 1))}
              className="p-2.5 text-chocolate"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              addToCart(product.id, qty, color, size);
              closeQuickView();
            }}
            className="flex-1 rounded-full bg-chocolate py-3 text-sm font-semibold text-white transition hover:bg-cocoa"
          >
            Add to Cart
          </button>
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label="Toggle wishlist"
            aria-pressed={isWishlisted(product.id)}
            className="rounded-full p-3 ring-1 ring-line transition hover:bg-cream"
          >
            <Heart
              className={`h-5 w-5 ${
                isWishlisted(product.id)
                  ? "fill-[#A33327] text-[#A33327]"
                  : "text-chocolate"
              }`}
            />
          </button>
        </div>

        <Link
          href={`/product/${product.id}`}
          onClick={closeQuickView}
          className="mt-4 text-center text-sm font-semibold text-cocoa underline-offset-4 hover:underline"
        >
          View Full Details →
        </Link>
      </div>
    </motion.div>
  );
}

export default function QuickView() {
  const { quickViewId, closeQuickView } = useStore();
  const product = quickViewId ? getProduct(quickViewId) : undefined;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeQuickView();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeQuickView]);

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-6"
          onClick={closeQuickView}
          role="dialog"
          aria-modal="true"
          aria-label={`Quick view: ${product.name}`}
        >
          {/* key resets colour/size/qty when a different product is opened */}
          <QuickViewBody key={product.id} product={product} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
