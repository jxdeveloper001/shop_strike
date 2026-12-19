"use client";

import Link from "next/link";
import Image from "next/image";
import { formatBDT, type Product } from "@/data/products";
import { useStore } from "@/context/StoreContext";

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useStore();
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
          <span className="absolute top-0 left-1/2 -translate-x-1/2 rounded-b-[14px] bg-chocolate px-3.5 py-1 text-[11px] font-semibold tracking-wide whitespace-nowrap text-white">
            {product.badge}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3">
        <Link
          href={`/product/${product.id}`}
          className="line-clamp-1 text-sm font-semibold text-ink transition hover:text-chocolate"
        >
          {product.name}
        </Link>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-[15px] font-bold text-chocolate">{formatBDT(product.price)}</span>
          {product.oldPrice && (
            <span className="text-[13px] text-muted line-through">{formatBDT(product.oldPrice)}</span>
          )}
        </div>
        <button
          type="button"
          onClick={() => addToCart(product.id, 1, product.colors[0]?.name, product.sizes[0])}
          /* Same symmetric elliptical curved shape as the mobile hero
             card (border-radius 7% / 26%), tuned for button proportions:
             a short button needs the vertical curve opened up or the
             shape reads as a plain rounded rectangle. */
          style={{ borderRadius: "8% / 50%" }}
          className="mt-2.5 w-full bg-[var(--color-button-bg)] py-2 text-[13px] font-semibold text-[var(--color-button-text)] transition hover:bg-[var(--color-button-hover)] active:scale-[0.98]"
        >
          Add to Cart
        </button>
      </div>
    </article>
  );
}
