"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Heart, Minus, Plus, RotateCcw, ShieldCheck, Star, Truck } from "lucide-react";
import { formatBDT, getProduct, relatedProducts } from "@/data/products";
import { useStore } from "@/context/StoreContext";
import ProductCard from "@/components/ProductCard";

export default function ProductDetail({ id }: { id: string }) {
  const product = getProduct(id);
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
        <h1 className="font-display text-3xl font-semibold text-chocolate">
          Product not found
        </h1>
        <p className="mt-2 text-sm text-muted">
          This piece may have sold out or moved. Have a look at the rest of the collection.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-block rounded-full bg-chocolate px-6 py-3 text-sm font-semibold text-white transition hover:bg-cocoa"
        >
          Browse All Products
        </Link>
      </div>
    );
  }

  const saved = isWishlisted(product.id);
  const related = relatedProducts(product, 5);

  // Guests shop without an account: cart, Buy Now and Wishlist work
  // for everyone, signed in or not — no login prompt here.
  const handleAddToCart = () => {
    addToCart(product.id, qty, color, size);
  };

  const handleBuyNow = () => {
    addToCart(product.id, qty, color, size);
    showToast("Added to cart — heading to checkout");
    router.push("/cart");
  };

  const handleWishlist = () => {
    toggleWishlist(product.id);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 pb-4 sm:px-6">
      <nav className="mb-4 text-sm text-muted" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-chocolate">
          Home
        </Link>
        {" / "}
        <Link href={`/category/${product.category}`} className="hover:text-chocolate">
          {product.category.replace("-", " ")}
        </Link>
        {" / "}
        <span className="text-ink">{product.name}</span>
      </nav>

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
            className={`relative aspect-square touch-manipulation overflow-hidden rounded-3xl bg-cream-deep ring-1 ring-line select-none ${
              zoomed ? "touch-none cursor-zoom-out" : "cursor-zoom-in"
            }`}
          >
            <Image
              src={galleryImages[imageIdx]}
              alt={product.name}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover transition-transform duration-200 ease-out will-change-transform"
              style={{
                transform: zoomed ? "scale(2)" : "scale(1)",
                transformOrigin: `${origin.x}% ${origin.y}%`,
              }}
              priority
              draggable={false}
            />
            {product.badge && (
              <span className="absolute top-4 left-4 rounded-full bg-chocolate px-3 py-1 text-xs font-semibold text-white">
                {product.badge}
              </span>
            )}
            <span className="absolute bottom-3 left-3 rounded-full bg-black/55 px-3 py-1 text-[11px] font-medium text-white sm:hidden">
              {zoomed ? "Double-tap to close" : "Double-tap to zoom"}
            </span>
          </div>
          <div className="mt-2.5 flex gap-3">
            {galleryImages.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => setImageIdx(i)}
                aria-label={`View image ${i + 1}`}
                className={`relative h-16 w-16 overflow-hidden rounded-xl ring-2 transition ${
                  imageIdx === i ? "ring-chocolate" : "ring-line hover:ring-cocoa"
                }`}
              >
                <Image src={src} alt="" fill sizes="80px" className="object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div>
          <h1 className="font-display text-2xl font-semibold text-chocolate sm:text-3xl">
            {product.name}
          </h1>
          <p className="mt-2 flex items-center gap-2 text-sm text-muted">
            <span className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  className={`h-4 w-4 ${
                    n <= Math.round(product.rating)
                      ? "fill-gold text-gold"
                      : "fill-sand text-sand"
                  }`}
                />
              ))}
            </span>
            {product.rating} · {product.reviews} reviews
          </p>

          <div className="mt-3 flex items-baseline gap-3">
            <span className="text-2xl font-bold text-chocolate">
              {formatBDT(product.price)}
            </span>
            {product.oldPrice && (
              <>
                <span className="text-base text-muted line-through">
                  {formatBDT(product.oldPrice)}
                </span>
                <span className="rounded-full bg-[#E8F5E9] px-2.5 py-1 text-xs font-semibold text-[#2E7D32]">
                  Save {formatBDT(product.oldPrice - product.price)}
                </span>
              </>
            )}
          </div>

          <p className="mt-3 leading-relaxed text-ink/80">{product.description}</p>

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
                    className={`rounded-full px-4 py-2 text-sm font-medium ring-1 transition ${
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

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-full bg-white ring-1 ring-line">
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
            <button
              type="button"
              onClick={handleAddToCart}
              className="flex-1 rounded-full bg-chocolate px-6 py-3 text-sm font-semibold text-white transition hover:bg-cocoa active:scale-[0.98]"
            >
              Add to Cart
            </button>
            <button
              type="button"
              onClick={handleWishlist}
              aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
              aria-pressed={saved}
              className="rounded-full p-3.5 ring-1 ring-line transition hover:bg-cream"
            >
              <Heart
                className={`h-5 w-5 ${saved ? "fill-[#A33327] text-[#A33327]" : "text-chocolate"}`}
              />
            </button>
          </div>
          <button
            type="button"
            onClick={handleBuyNow}
            className="mt-2.5 w-full rounded-full bg-tan py-3 text-sm font-semibold text-chocolate transition hover:bg-gold"
          >
            Buy Now
          </button>

          <div className="mt-5 space-y-2 rounded-2xl bg-cream-deep p-3.5 text-sm ring-1 ring-line">
            <p className="flex items-center gap-2 text-ink/80">
              <Truck className="h-4 w-4 text-chocolate" /> Free delivery on orders over ৳3,000
            </p>
            <p className="flex items-center gap-2 text-ink/80">
              <ShieldCheck className="h-4 w-4 text-chocolate" /> Cash on delivery available
            </p>
            <p className="flex items-center gap-2 text-ink/80">
              <RotateCcw className="h-4 w-4 text-chocolate" /> Easy returns within 30 days
            </p>
          </div>

          <div className="mt-6">
            <h2 className="text-sm font-semibold tracking-wide text-chocolate uppercase">
              Specifications
            </h2>
            <dl className="mt-3 divide-y divide-line rounded-2xl bg-white ring-1 ring-line">
              {product.specs.map((s) => (
                <div key={s.label} className="flex gap-4 px-4 py-2.5 text-sm">
                  <dt className="w-32 shrink-0 font-medium text-muted">{s.label}</dt>
                  <dd className="text-ink">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-semibold text-chocolate sm:text-3xl">
          You May Also Like
        </h2>
        <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {related.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
