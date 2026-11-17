"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart, Star } from "lucide-react";
import { formatBDT, type Product } from "@/data/products";
import { useStore } from "@/context/StoreContext";

function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`h-3.5 w-3.5 ${
            n <= Math.round(rating) ? "fill-gold text-gold" : "fill-sand text-sand"
          }`}
        />
      ))}
    </span>
  );
}

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, isWishlisted, openQuickView } = useStore();
  const saved = isWishlisted(product.id);
  const discount = product.oldPrice
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-line transition duration-300 hover:shadow-lg hover:shadow-chocolate/10">
      <div className="relative aspect-[4/5] overflow-hidden bg-cream-deep">
        <Link href={`/product/${product.id}`} aria-label={product.name}>
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        </Link>
        {product.badge && (
          <span className="absolute top-3 left-3 rounded-full bg-chocolate px-2.5 py-1 text-[11px] font-semibold tracking-wide text-white">
            {product.badge}
          </span>
        )}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={saved}
          className="absolute top-3 right-3 rounded-full bg-white/95 p-2 shadow-sm ring-1 ring-line transition hover:scale-110"
        >
          <Heart
            className={`h-4 w-4 ${saved ? "fill-[#A33327] text-[#A33327]" : "text-chocolate"}`}
          />
        </button>
        <button
          type="button"
          onClick={() => openQuickView(product.id)}
          className="absolute inset-x-3 bottom-3 rounded-full bg-white/95 py-2.5 text-sm font-semibold text-chocolate opacity-0 shadow-md transition duration-300 group-hover:opacity-100 focus:opacity-100 max-lg:hidden"
        >
          Quick View
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <Stars rating={product.rating} />
          <span className="text-xs text-muted">({product.reviews})</span>
        </div>
        <Link
          href={`/product/${product.id}`}
          className="mt-2 line-clamp-1 text-[15px] font-semibold text-ink transition hover:text-chocolate"
        >
          {product.name}
        </Link>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-base font-bold text-chocolate">{formatBDT(product.price)}</span>
          {product.oldPrice && (
            <>
              <span className="text-sm text-muted line-through">{formatBDT(product.oldPrice)}</span>
              <span className="text-xs font-semibold text-[#2E7D32]">-{discount}%</span>
            </>
          )}
        </div>
        <button
          type="button"
          onClick={() => addToCart(product.id, 1, product.colors[0]?.name, product.sizes[0])}
          className="mt-3 w-full rounded-full bg-chocolate py-2.5 text-sm font-semibold text-white transition hover:bg-cocoa active:scale-[0.98]"
        >
          Add to Cart
        </button>
      </div>
    </article>
  );
}
