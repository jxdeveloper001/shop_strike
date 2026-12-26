"use client";

import Link from "next/link";
import Image from "@/components/SmartImage";
import { formatBDT } from "@/lib/format";
import type { Product } from "@/data/products";
import { useStore } from "@/context/StoreContext";

/**
 * Editorial product card (2026-12-25 round 2).
 * The old white box + shadow + sans text read as a generic template.
 * This is an atelier presentation instead: the photograph IS the card
 * (tall 3/4 crop, 5px radius per the owner's rule, hairline inner
 * frame that draws in on hover, vertical category spine label, second
 * photo crossfading in on hover where one exists), and the words sit
 * directly on the page like a fashion lookbook caption — catalogue
 * number + category eyebrow, Cormorant name, hairline, tracked price.
 * Badge stays flush top-center; Add to Cart keeps its 14px/50% shape
 * (owner 2026-12-26: the mobile shape everywhere — a fixed 14px
 * horizontal radius, since the old 8% stretched wider on PC cards).
 */
export default function ProductCard({
  product,
  index,
  tone = "light",
  featured = false,
}: {
  product: Product;
  index?: number;
  tone?: "light" | "dark";
  featured?: boolean;
}) {
  const { addToCart } = useStore();
  const dark = tone === "dark";
  const categoryLabel = product.category.replace(/-/g, " ").toUpperCase();
  const secondImage = product.images[1];

  return (
    <article className="group flex h-full flex-col" style={{ borderRadius: "5px" }}>
      <div
        style={{ borderRadius: "5px" }}
        className={`relative overflow-hidden bg-cream-deep ring-1 transition duration-700 ${
          dark ? "ring-cream/15 group-hover:ring-tan/70" : "ring-line group-hover:ring-tan/70"
        } ${featured ? "aspect-[4/3] lg:aspect-auto lg:min-h-[420px] lg:flex-1" : "aspect-[3/4]"}`}
      >
        <Link href={`/product/${product.id}`} aria-label={product.name} className="absolute inset-0">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes={
              featured
                ? "(max-width: 640px) 100vw, 50vw"
                : "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            }
            className="object-cover transition duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
          />
          {secondImage ? (
            <Image
              src={secondImage}
              alt=""
              fill
              sizes="(max-width: 640px) 50vw, 20vw"
              className="object-cover opacity-0 transition duration-[900ms] ease-out group-hover:scale-[1.03] group-hover:opacity-100"
            />
          ) : null}
          <span aria-hidden="true" className="fx-shine" />
          {/* Hairline inner frame — draws in on hover, like a mounted print */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 border border-cream/0 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:inset-2.5 group-hover:border-cream/60"
            style={{ borderRadius: "3px" }}
          />
          {/* Vertical spine label, fashion-editorial style */}
          <span
            aria-hidden="true"
            className="absolute bottom-4 left-3.5 hidden text-[9px] font-semibold tracking-[0.42em] text-cream/0 uppercase transition duration-700 [writing-mode:vertical-rl] group-hover:text-cream/90 sm:block"
            style={{ textShadow: "0 1px 8px rgba(28,16,8,0.55)" }}
          >
            {categoryLabel}
          </span>
        </Link>
        {product.badge && (
          <span className="font-heading absolute top-0 left-1/2 z-10 -translate-x-1/2 rounded-b-[10px] bg-chocolate px-4 py-1 text-[15px] leading-tight font-semibold whitespace-nowrap text-cream italic shadow-sm">
            {product.badge}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col pt-3.5">
        <p
          className={`text-[9px] font-bold tracking-[0.34em] uppercase ${
            dark ? "text-tan" : "text-gold"
          }`}
        >
          {index !== undefined ? `N°${String(index + 1).padStart(2, "0")} — ` : ""}
          {categoryLabel}
        </p>
        <Link
          href={`/product/${product.id}`}
          className={`font-heading mt-1 line-clamp-1 leading-[1.05] font-semibold transition ${
            featured ? "text-[26px] sm:text-[32px]" : "text-[20px] sm:text-[21px]"
          } ${dark ? "text-cream hover:text-tan" : "text-chocolate hover:text-cocoa"}`}
        >
          {product.name}
        </Link>
        <div
          className={`mt-2 flex items-baseline gap-2.5 border-t pt-2 ${
            dark ? "border-cream/15" : "border-line"
          }`}
        >
          <span
            className={`text-[13px] font-bold tracking-[0.14em] ${
              dark ? "text-cream" : "text-chocolate"
            }`}
          >
            {formatBDT(product.price)}
          </span>
          {product.oldPrice && (
            <span
              className={`text-[11px] tracking-[0.1em] line-through ${
                dark ? "text-cream/45" : "text-muted"
              }`}
            >
              {formatBDT(product.oldPrice)}
            </span>
          )}
          <span
            aria-hidden="true"
            className={`ml-auto h-1 w-1 rotate-45 ${dark ? "bg-tan" : "bg-gold"}`}
          />
        </div>
        <button
          type="button"
          onClick={() => addToCart(product.id, 1, product.colors[0]?.name, product.sizes[0])}
          style={{ borderRadius: "14px / 50%" }}
          className={`fx-btn mt-3 w-full overflow-hidden py-2.5 text-[11px] font-bold tracking-[0.24em] uppercase transition active:scale-[0.98] ${
            dark
              ? "bg-cream text-chocolate hover:bg-tan"
              : "bg-[var(--color-button-bg)] text-[var(--color-button-text)] hover:bg-[var(--color-button-hover)]"
          }`}
        >
          Add to Cart
        </button>
      </div>
    </article>
  );
}
