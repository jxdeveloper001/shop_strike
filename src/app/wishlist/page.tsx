"use client";

import Link from "next/link";
import Image from "@/components/SmartImage";
import { Bookmark, Trash2 } from "lucide-react";
import { formatBDT } from "@/lib/format";
import { useCatalog, catalogProduct } from "@/context/CatalogContext";
import { useStore } from "@/context/StoreContext";

export default function WishlistPage() {
  const { wishlist, toggleWishlist, addToCart } = useStore();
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
        <h1 className="mt-5 font-display text-3xl font-semibold text-chocolate">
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
      <h1 className="font-display text-3xl font-semibold text-chocolate sm:text-4xl">
        My Wishlist
      </h1>
      <p className="mt-1 text-sm text-muted">
        {items.length} saved {items.length === 1 ? "item" : "items"}
      </p>
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {items.map((p) => (
          <article
            key={p.id}
            style={{ borderRadius: "5px" }}
            className="group flex flex-col overflow-hidden bg-white shadow-[0_18px_36px_-24px_rgba(59,35,20,0.35)] ring-1 ring-line transition duration-500 hover:-translate-y-1.5 hover:shadow-[0_30px_50px_-24px_rgba(59,35,20,0.45)] hover:ring-tan/60"
          >
            <div className="relative aspect-[4/5] overflow-hidden bg-cream-deep">
              <Link href={`/product/${p.id}`} aria-label={p.name}>
                <Image
                  src={p.images[0]}
                  alt={p.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
              </Link>
              <button
                type="button"
                onClick={() => toggleWishlist(p.id)}
                aria-label={`Remove ${p.name} from wishlist`}
                className="absolute top-3 right-3 rounded-full bg-white/95 p-2 shadow-sm ring-1 ring-line transition hover:scale-110"
              >
                <Trash2 className="h-4 w-4 text-[#A33327]" />
              </button>
            </div>
            <div className="flex flex-1 flex-col p-4">
              <Link
                href={`/product/${p.id}`}
                className="line-clamp-1 text-[15px] font-semibold text-ink transition hover:text-chocolate"
              >
                {p.name}
              </Link>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-base font-bold text-chocolate">{formatBDT(p.price)}</span>
                {p.oldPrice && (
                  <span className="text-sm text-muted line-through">{formatBDT(p.oldPrice)}</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => addToCart(p.id, 1, p.colors[0]?.name, p.sizes[0])}
                style={{ borderRadius: "8% / 50%" }}
                className="fx-btn mt-3 w-full overflow-hidden bg-[var(--color-button-bg)] py-2.5 text-sm font-semibold text-[var(--color-button-text)] transition hover:bg-[var(--color-button-hover)] active:scale-[0.98]"
              >
                Add to Cart
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
