"use client";

import Link from "next/link";
import Image from "@/components/SmartImage";
import { formatBDT } from "@/lib/format";
import type { Product } from "@/data/products";
import { useStore } from "@/context/StoreContext";

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useStore();
  return (
    <article
      /* Curved card shape (reference: tall card, strong symmetric
         elliptical corners on all four, thin light border, soft
         shadow, image filling edge-to-edge). 15%/8.5% on a tall
         product card gives the same pronounced curve family as the
         mobile hero's 7%/26% on its wide card — top corners curve
         down the sides, bottom corners curve up — without eating
         the text/button area. overflow-hidden clips the image to
         the shape; the ring follows the radius as the border. */
      style={{ borderRadius: "5px" }}
      className="fx-card group flex flex-col overflow-hidden bg-white shadow-[0_18px_36px_-24px_rgba(59,35,20,0.35)] ring-1 ring-line transition duration-500 hover:-translate-y-1.5 hover:shadow-[0_30px_50px_-24px_rgba(59,35,20,0.45)] hover:ring-tan/60"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-cream-deep">
        <Link href={`/product/${product.id}`} aria-label={product.name}>
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className="object-cover transition duration-700 ease-out group-hover:scale-[1.07]"
          />
          <span aria-hidden="true" className="fx-shine" />
        </Link>
        {product.badge && (
          <span className="absolute top-0 left-1/2 z-10 -translate-x-1/2 rounded-b-[10px] bg-chocolate px-3.5 py-1 text-[11px] font-semibold tracking-wide whitespace-nowrap text-white shadow-sm">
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
          className="fx-btn mt-2.5 w-full overflow-hidden bg-[var(--color-button-bg)] py-2 text-[13px] font-semibold text-[var(--color-button-text)] transition hover:bg-[var(--color-button-hover)] active:scale-[0.98]"
        >
          Add to Cart
        </button>
      </div>
    </article>
  );
}
