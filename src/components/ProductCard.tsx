"use client";

import Link from "next/link";
import Image from "next/image";
import { Star } from "lucide-react";
import { formatBDT, type Product } from "@/data/products";
import { useStore } from "@/context/StoreContext";

function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`h-3 w-3 ${
            n <= Math.round(rating) ? "fill-gold text-gold" : "fill-sand text-sand"
          }`}
        />
      ))}
    </span>
  );
}

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useStore();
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
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        </Link>
        {product.badge && (
          <span className="absolute top-3 left-3 rounded-full bg-chocolate px-2.5 py-1 text-[11px] font-semibold tracking-wide text-white">
            {product.badge}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3">
        <div className="flex items-center justify-between gap-2">
          <Stars rating={product.rating} />
          <span className="text-xs text-muted">({product.reviews})</span>
        </div>
        <Link
          href={`/product/${product.id}`}
          className="mt-1.5 line-clamp-1 text-sm font-semibold text-ink transition hover:text-chocolate"
        >
          {product.name}
        </Link>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-[15px] font-bold text-chocolate">{formatBDT(product.price)}</span>
          {product.oldPrice && (
            <>
              <span className="text-[13px] text-muted line-through">{formatBDT(product.oldPrice)}</span>
              <span className="text-xs font-semibold text-[#2E7D32]">-{discount}%</span>
            </>
          )}
        </div>
        <button
          type="button"
          onClick={() => addToCart(product.id, 1, product.colors[0]?.name, product.sizes[0])}
          className="mt-2.5 w-full rounded-full bg-[var(--color-button-bg)] py-2 text-[13px] font-semibold text-[var(--color-button-text)] transition hover:bg-[var(--color-button-hover)] active:scale-[0.98]"
        >
          Add to Cart
        </button>
      </div>
    </article>
  );
}
