"use client";

import Link from "next/link";
import { Bookmark, Trash2 } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { useCatalog, catalogProduct } from "@/context/CatalogContext";
import { useStore } from "@/context/StoreContext";

export default function WishlistPage() {
  const { wishlist, toggleWishlist } = useStore();
  const catalog = useCatalog();
  const items = wishlist
    .map((id) => catalogProduct(catalog, id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-cream-deep ring-1 ring-line">
          <Bookmark className="h-8 w-8 text-chocolate" />
        </span>
        <h1 className="mt-5 font-heading text-[40px] leading-none font-semibold italic text-chocolate">
          Your wishlist is empty
        </h1>
        <p className="mt-2 text-sm text-muted">
          Tap the bookmark on any product to save it here for later.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-block rounded-full bg-[var(--color-button-bg)] px-6 py-3 text-sm font-semibold text-[var(--color-button-text)] transition hover:bg-[var(--color-button-hover)]"
        >
          Discover Products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 pb-[150px] sm:px-6">
      <h1 className="font-heading text-[40px] leading-none font-semibold italic text-chocolate sm:text-4xl">
        My Wishlist
      </h1>
      <p className="mt-1 text-sm text-muted">
        {items.length} saved {items.length === 1 ? "item" : "items"}
      </p>
      <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-5">
        {items.map((p, i) => (
          <div key={p.id} className="relative">
            <ProductCard product={p} index={i} />
            <button
              type="button"
              onClick={() => toggleWishlist(p.id)}
              aria-label={`Remove ${p.name} from wishlist`}
              className="absolute top-2.5 right-2.5 z-10 bg-cream/95 p-2 shadow-sm ring-1 ring-line transition hover:scale-110"
              style={{ borderRadius: "5px" }}
            >
              <Trash2 className="h-4 w-4 text-[#A33327]" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
