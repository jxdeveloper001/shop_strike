"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "@/components/SmartImage";
import { useRouter } from "next/navigation";
import { Bookmark, Minus, Plus, Star } from "lucide-react";
import { formatBDT } from "@/lib/format";
import { useCatalog, catalogProduct, catalogRelated } from "@/context/CatalogContext";
import { useStore } from "@/context/StoreContext";
import ProductCard from "@/components/ProductCard";

export default function ProductDetail({ id }: { id: string }) {
  const catalog = useCatalog();
  const product = catalogProduct(catalog, id);
  const { addToCart, toggleWishlist, isWishlisted, showToast } = useStore();
  const router = useRouter();

  const [imageIdx, setImageIdx] = useState(0);
  const [color, setColor] = useState<string | undefined>(product?.colors[0]?.name);
  const [size, setSize] = useState<string | undefined>(product?.sizes[0]);
  const [qty, setQty] = useState(1);

  // Zoom: hover to zoom on desktop, double-tap to zoom on phone.
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const imageWrapRef = useRef<HTMLDivElement>(null);

  // Gallery = the product's images, plus any colour-variant image not
  // already listed, so every colour can be shown.
  const galleryImages = useMemo(() => {
    if (!product) return [];
    const list = [...product.images];
    for (const src of Object.values(product.colorImages ?? {})) {
      if (!list.includes(src)) list.push(src);
    }
    return list;
  }, [product]);

  const updateOriginFromPoint = (clientX: number, clientY: number) => {
    const el = imageWrapRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setOrigin({
      x: Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)),
      y: Math.min(100, Math.max(0, ((clientY - r.top) / r.height) * 100)),
    });
  };

  const handleColor = (c: { name: string; hex: string }) => {
    setColor(c.name);
    const src = product?.colorImages?.[c.name];
    if (src) {
      const i = galleryImages.indexOf(src);
      if (i >= 0) setImageIdx(i);
    }
    setZoomed(false);
  };

  if (!product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 text-center">
        <h1 className="font-heading text-[40px] leading-none font-semibold italic text-chocolate">
          Product not found
        </h1>
        <p className="mt-2 text-sm text-muted">
          This piece may have sold out or moved. Have a look at the rest of the collection.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-block rounded-full bg-[var(--color-button-bg)] px-6 py-3 text-sm font-semibold text-[var(--color-button-text)] transition hover:bg-[var(--color-button-hover)]"
        >
          Browse All Products
        </Link>
      </div>
    );
  }

  const saved = isWishlisted(product.id);
  const related = catalogRelated(catalog, product, 5);

  // Sign-in required for cart, Buy Now and Wishlist: addToCart
  // returns false for a guest (and opens the Google sign-in popup),
  // so Buy Now must not navigate in that case.
  const handleAddToCart = () => {
    addToCart(product.id, qty, color, size);
  };

  const handleBuyNow = () => {
    if (addToCart(product.id, qty, color, size)) {
      showToast("Added to cart — heading to checkout");
      router.push("/cart");
    }
  };

  const handleWishlist = () => {
    toggleWishlist(product.id);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 pb-[150px] sm:px-6">
      <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
        <div>
          <div
            ref={imageWrapRef}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") setZoomed(true);
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === "mouse") setZoomed(false);
            }}
            onPointerMove={(e) => {
              if (e.pointerType === "mouse") updateOriginFromPoint(e.clientX, e.clientY);
            }}
            onDoubleClick={() => setZoomed((z) => !z)}
            onTouchMove={(e) => {
              if (!zoomed) return;
              const t = e.touches[0];
              if (t) updateOriginFromPoint(t.clientX, t.clientY);
            }}
            style={{ borderRadius: "5px" }}
            className={`relative aspect-[4/5] touch-manipulation overflow-hidden bg-cream-deep ring-1 ring-line select-none sm:aspect-[5/6] ${
              zoomed ? "touch-none cursor-zoom-out" : "cursor-zoom-in"
            }`}
          >
            <Image
              src={galleryImages[imageIdx]}
              alt={product.name}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              cdnWidth={1200}
              className="object-cover transition-transform duration-200 ease-out will-change-transform"
              style={{
                transform: zoomed ? "scale(2)" : "scale(1)",
                transformOrigin: `${origin.x}% ${origin.y}%`,
              }}
              priority
              draggable={false}
            />
            {product.badge && (
              <span className="font-heading absolute top-0 left-1/2 z-10 -translate-x-1/2 rounded-b-[10px] bg-chocolate px-5 py-1.5 text-[17px] leading-tight font-semibold whitespace-nowrap text-cream italic">
                {product.badge}
              </span>
            )}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 border border-cream/50"
              style={{ borderRadius: "3px" }}
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {galleryImages.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => setImageIdx(i)}
                aria-label={`View image ${i + 1}`}
                style={{ borderRadius: "5px" }}
                  className={`relative h-16 w-14 overflow-hidden ring-1 transition sm:h-20 sm:w-16 ${
                  imageIdx === i ? "ring-2 ring-chocolate" : "ring-line hover:ring-tan"
                }`}
              >
                <Image src={src} alt="" fill sizes="80px" cdnWidth={160} className="object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div className="fx-stitch bg-[#fffdf9] p-6 ring-1 ring-line sm:p-8 lg:sticky lg:top-36 lg:self-start" style={{ borderRadius: "5px" }}>
          <p className="text-[10px] font-bold tracking-[0.44em] text-gold uppercase">
            {product.category.replace(/-/g, " ")}
            {product.gender ? ` — ${product.gender}` : ""}
          </p>
          <h1 className="font-heading mt-2 text-[38px] leading-[0.98] font-semibold text-chocolate sm:text-[52px]">
            {product.name}
          </h1>

          {/* Price left (old price + Save pill kept), rating right:
              one star + the actual rating value. */}
          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 border-y border-line py-4">
            <span className="font-heading text-[34px] leading-none font-semibold text-chocolate">
              {formatBDT(product.price)}
            </span>
            {product.oldPrice && (
              <>
                <span className="text-base text-muted line-through">
                  {formatBDT(product.oldPrice)}
                </span>
                <span className="border border-gold/60 px-2.5 py-1 text-[10px] font-bold tracking-[0.18em] text-cocoa uppercase">
                  Save {formatBDT(product.oldPrice - product.price)}
                </span>
              </>
            )}
            <span
              className="ml-auto flex items-center gap-1.5 text-base font-semibold text-chocolate"
              aria-label={`Rated ${product.rating} out of 5`}
            >
              <Star className="h-5 w-5 fill-gold text-gold" />
              {product.rating}
            </span>
          </div>

          {product.colors.length > 0 && (
            <div className="mt-5">
              <span className="text-xs font-semibold tracking-wide text-muted uppercase">
                Colour — {color}
              </span>
              <div className="mt-2 flex gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => handleColor(c)}
                    aria-label={`Colour ${c.name}`}
                    aria-pressed={color === c.name}
                    className={`h-9 w-9 rounded-full ring-2 ring-offset-2 transition ${
                      color === c.name ? "ring-chocolate" : "ring-line"
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            </div>
          )}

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
                    style={{ borderRadius: "5px" }}
                      className={`px-5 py-2.5 text-[12px] font-bold tracking-[0.14em] ring-1 transition ${
                      size === s
                        ? "bg-[var(--color-button-bg)] text-[var(--color-button-text)] ring-[var(--color-button-bg)]"
                        : "bg-white text-ink ring-line hover:ring-cocoa"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-5">
            <span className="block text-xs font-semibold tracking-wide text-muted uppercase">
              Quantity
            </span>
            <div style={{ borderRadius: "5px" }} className="mt-2 inline-flex items-center bg-white ring-1 ring-line">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="p-3 text-chocolate"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-8 text-center text-sm font-semibold">{qty}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQty((q) => Math.min(9, q + 1))}
                className="p-3 text-chocolate"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleWishlist}
            aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
            aria-pressed={saved}
            style={{ borderRadius: "8% / 50%" }}
            className="fx-btn mt-6 flex w-full items-center justify-center gap-2 overflow-hidden bg-white px-6 py-3.5 text-[12px] font-bold tracking-[0.24em] text-chocolate uppercase ring-1 ring-line transition hover:bg-cream active:scale-[0.98]"
          >
            <Bookmark
              className={`h-5 w-5 ${saved ? "fill-[#A33327] text-[#A33327]" : "text-chocolate"}`}
            />
            {saved ? "Saved to Wishlist" : "Add to Wishlist"}
          </button>
          <button
            type="button"
            onClick={handleAddToCart}
            style={{ borderRadius: "8% / 50%" }}
            className="fx-btn mt-2.5 w-full overflow-hidden bg-[var(--color-button-bg)] px-6 py-4 text-[12px] font-bold tracking-[0.24em] text-[var(--color-button-text)] uppercase transition hover:bg-[var(--color-button-hover)] active:scale-[0.98]"
          >
            Add to Cart
          </button>
          <button
            type="button"
            onClick={handleBuyNow}
            style={{ borderRadius: "8% / 50%" }}
            className="fx-btn mt-2.5 w-full overflow-hidden bg-tan px-6 py-4 text-[12px] font-bold tracking-[0.24em] text-chocolate uppercase transition hover:bg-gold active:scale-[0.98]"
          >
            Buy Now
          </button>

          <div className="mt-8 border-t border-line pt-6">
            <p className="text-[10px] font-bold tracking-[0.44em] text-gold uppercase">The Piece</p>
            <p className="font-heading mt-3 text-[19px] leading-relaxed text-ink/85 first-letter:float-left first-letter:mr-2 first-letter:text-[52px] first-letter:leading-[0.85] first-letter:font-semibold first-letter:text-chocolate">
              {product.description}
            </p>
            {product.specs.length > 0 && (
              <dl className="mt-6">
                {product.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex items-baseline justify-between gap-6 border-b border-line/80 py-2.5"
                  >
                    <dt className="text-[10px] font-bold tracking-[0.28em] text-muted uppercase">
                      {spec.label}
                    </dt>
                    <dd className="text-right text-sm font-medium text-chocolate">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

        </div>
      </div>

      <section className="mt-24 sm:mt-32">
        <p className="text-center text-[10px] font-bold tracking-[0.44em] text-gold uppercase">
          Continue the Story
        </p>
        <h2 className="font-heading mt-2 text-center text-[32px] leading-none font-semibold text-chocolate sm:text-[42px]">
          You May Also Like
        </h2>
        <div className="mt-9 grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-5">
          {related.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </section>
    </div>
  );
}
