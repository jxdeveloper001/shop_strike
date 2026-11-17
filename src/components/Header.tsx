"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Icon } from "@iconify/react";
import { useStore } from "@/context/StoreContext";
import { categories, formatBDT, searchProducts } from "@/data/products";

const NAV_LINKS = [
  { label: "New In", href: "/shop?sort=new" },
  { label: "Shop All", href: "/shop" },
  { label: "Shoes", href: "/category/shoes" },
  { label: "Bags", href: "/category/bags" },
  { label: "Belts", href: "/category/belts" },
  { label: "Wallets", href: "/category/wallets" },
  { label: "Money Bags", href: "/category/money-bags" },
  { label: "Accessories", href: "/category/accessories" },
  { label: "Sale", href: "/shop?sale=1" },
];

export default function Header() {
  const { cartCount, wishlist } = useStore();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const mobileBoxRef = useRef<HTMLDivElement>(null);

  const results = query.trim() ? searchProducts(query).slice(0, 6) : [];

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (
        boxRef.current &&
        !boxRef.current.contains(e.target as Node) &&
        mobileBoxRef.current &&
        !mobileBoxRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const submitSearch = () => {
    if (!query.trim()) return;
    setOpen(false);
    setMobileOpen(false);
    router.push(`/shop?q=${encodeURIComponent(query.trim())}`);
  };

  const searchBox = (id: string, ref: React.RefObject<HTMLDivElement | null>) => (
    <div ref={ref} className="relative w-full">
      <Icon
        icon="solar:magnifer-linear"
        className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-muted"
        width={20}
        height={20}
      />
      <input
        id={id}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter") submitSearch();
          if (e.key === "Escape") setOpen(false);
        }}
        type="search"
        placeholder="Search shoes, bags, wallets…"
        aria-label="Search products"
        className="w-full rounded-full border border-line bg-white py-2.5 pr-4 pl-11 text-sm text-ink placeholder:text-muted focus:border-cocoa focus:ring-2 focus:ring-tan/40 focus:outline-none"
      />
      {open && query.trim() && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-line bg-white shadow-xl shadow-chocolate/10">
          {results.length === 0 ? (
            <p className="px-4 py-5 text-center text-sm text-muted">
              No products found for “{query.trim()}”.
            </p>
          ) : (
            <ul>
              {results.map((p) => (
                <li key={p.id}>
                  <Link
                    href={`/product/${p.id}`}
                    onClick={() => {
                      setOpen(false);
                      setMobileOpen(false);
                    }}
                    className="flex items-center gap-3 px-3 py-2.5 transition hover:bg-cream"
                  >
                    <Image
                      src={p.images[0]}
                      alt={p.name}
                      width={48}
                      height={48}
                      className="h-12 w-12 rounded-xl object-cover"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-ink">
                        {p.name}
                      </span>
                      <span className="block text-xs text-muted">
                        {categories.find((c) => c.slug === p.category)?.name}
                      </span>
                    </span>
                    <span className="text-sm font-semibold text-chocolate">
                      {formatBDT(p.price)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <button
            type="button"
            onClick={submitSearch}
            className="w-full border-t border-line bg-cream px-4 py-2.5 text-center text-sm font-medium text-chocolate transition hover:bg-cream-deep"
          >
            See all results for “{query.trim()}”
          </button>
        </div>
      )}
    </div>
  );

  return (
    <header className="sticky top-0 z-40">
      <div className="bg-chocolate px-4 py-2 text-center text-[11px] font-medium tracking-[0.14em] text-cream uppercase sm:text-xs">
        Free delivery on orders over ৳3,000 &nbsp;•&nbsp; Cash on delivery available
      </div>

      <div className="border-b border-line bg-cream/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:gap-6 sm:px-6">
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-full p-2 text-chocolate transition hover:bg-cream-deep lg:hidden"
          >
            <Icon icon="solar:hamburger-menu-linear" width={24} height={24} />
          </button>

          <Link href="/" className="flex shrink-0 items-baseline gap-1.5">
            <span className="font-display text-[22px] leading-none font-bold tracking-wide text-chocolate sm:text-2xl">
              SHOP STRIKE
            </span>
            <span className="hidden h-2 w-2 rounded-full bg-tan sm:inline-block" />
          </Link>

          <div className="hidden flex-1 md:block">{searchBox("search-desktop", boxRef)}</div>

          <div className="ml-auto flex items-center gap-0.5 sm:gap-1">
            <Link
              href="/cart"
              aria-label={`Cart, ${cartCount} items`}
              className="relative rounded-full p-2.5 text-chocolate transition hover:bg-cream-deep"
            >
              <Icon icon="solar:cart-3-linear" width={23} height={23} />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-chocolate px-1 text-[11px] font-semibold text-white">
                  {cartCount}
                </span>
              )}
            </Link>
            <Link
              href="/wishlist"
              aria-label={`Wishlist, ${wishlist.length} items`}
              className="relative rounded-full p-2.5 text-chocolate transition hover:bg-cream-deep"
            >
              <Icon icon="solar:heart-linear" width={23} height={23} />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-chocolate px-1 text-[11px] font-semibold text-white">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <Link
              href="/login"
              aria-label="Account"
              className="rounded-full p-2.5 text-chocolate transition hover:bg-cream-deep"
            >
              <Icon icon="solar:user-linear" width={23} height={23} />
            </Link>
          </div>
        </div>

        <div className="px-4 pb-3 md:hidden">{searchBox("search-mobile", mobileBoxRef)}</div>

        <nav className="hidden border-t border-line/70 lg:block" aria-label="Categories">
          <ul className="mx-auto flex max-w-7xl items-center justify-center gap-1 px-6">
            {NAV_LINKS.map((l) => (
              <li key={l.label}>
                <Link
                  href={l.href}
                  className={`block rounded-full px-4 py-2.5 text-[13px] font-medium tracking-wide transition hover:bg-cream-deep hover:text-chocolate ${
                    l.label === "Sale" ? "text-[#A33327]" : "text-ink/80"
                  }`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {mobileOpen && (
          <nav className="border-t border-line bg-cream px-4 py-2 lg:hidden" aria-label="Mobile categories">
            <ul>
              {NAV_LINKS.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    onClick={() => setMobileOpen(false)}
                    className={`block rounded-xl px-3 py-3 text-sm font-medium transition hover:bg-cream-deep ${
                      l.label === "Sale" ? "text-[#A33327]" : "text-ink"
                    }`}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </header>
  );
}
