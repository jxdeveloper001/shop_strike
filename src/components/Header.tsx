"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Icon } from "@iconify/react";
import { useStore } from "@/context/StoreContext";
import { useAuth } from "@/context/AuthContext";
import { categories, formatBDT, searchProducts } from "@/data/products";
import MobileSearchOverlay from "@/components/MobileSearchOverlay";

const NAV_LINKS = [
  { label: "Shop All", href: "/shop" },
  { label: "Offer", href: "/shop?sale=1" },
  { label: "Mens", href: "/shop?gender=mens" },
  { label: "Womens", href: "/shop?gender=womens" },
  { label: "Fresh Collection", href: "/category/fresh-collection" },
];

export default function Header() {
  const { cartCount } = useStore();
  const { user, openLoginModal } = useAuth();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  const results = query.trim() ? searchProducts(query).slice(0, 6) : [];

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  // Mobile menu: tapping anywhere outside the header closes it.
  useEffect(() => {
    if (!mobileOpen) return;
    const onOutside = (e: MouseEvent | TouchEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("touchstart", onOutside);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("touchstart", onOutside);
    };
  }, [mobileOpen]);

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
    <header ref={headerRef} className="sticky top-0 z-40">
      <div className="border-b border-line bg-cream/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:gap-5 sm:px-6">
          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-full p-2 text-chocolate transition hover:bg-cream-deep lg:hidden"
          >
            <Icon icon="solar:hamburger-menu-linear" width={24} height={24} />
          </button>

          <Link href="/" className="flex shrink-0 items-center" aria-label="Shop Strike — home">
            <Image
              src="/logo.png"
              alt="Shop Strike"
              width={300}
              height={117}
              priority
              className="h-10 w-auto sm:h-11"
            />
          </Link>

          <div className="hidden md:block md:min-w-0 md:flex-1 md:max-w-sm xl:max-w-[460px]">
            {searchBox("search-desktop", boxRef)}
          </div>

          {/* Nav letters sit at the far right of the header, just left of
              the cart/account icons (desktop only — on mobile they live in
              the hamburger menu). Chocolate letters; a line grows in
              under the letter on hover. */}
          <nav className="ml-auto hidden items-center gap-0.5 lg:flex" aria-label="Categories">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.label}
                href={l.href}
                className="group relative px-3 py-2 text-[13px] font-medium tracking-wide whitespace-nowrap text-chocolate transition"
              >
                {l.label}
                <span
                  aria-hidden="true"
                  className="absolute inset-x-3 bottom-0.5 h-[2px] origin-center rounded-full bg-chocolate transition-transform duration-300 [transform:scaleX(0)] group-hover:[transform:scaleX(1)]"
                />
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-0.5 sm:gap-1 lg:ml-3">
            <button
              type="button"
              aria-label="Search"
              onClick={() => setMobileSearchOpen(true)}
              className="rounded-full p-2.5 text-chocolate transition hover:bg-cream-deep md:hidden"
            >
              <Icon icon="solar:magnifer-linear" width={23} height={23} />
            </button>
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
            {user ? (
              <Link
                href="/account"
                aria-label={`Account, signed in as ${user.name}`}
                className="rounded-full p-2.5 text-chocolate transition hover:bg-cream-deep"
              >
                <span className="flex h-[23px] w-[23px] items-center justify-center rounded-full bg-chocolate text-sm font-bold text-white">
                  {user.name.charAt(0)}
                </span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={openLoginModal}
                aria-label="Account — sign in"
                className="rounded-full p-2.5 text-chocolate transition hover:bg-cream-deep"
              >
                <Icon icon="solar:user-linear" width={23} height={23} />
              </button>
            )}
          </div>
        </div>

        {/* Mobile (hamburger) menu — slides open with a smooth
            grid-rows + fade animation; tapping outside the header
            closes it (see the outside-tap effect above). */}
        <div
          className={`grid transition-[grid-template-rows] duration-300 ease-in-out lg:hidden ${
            mobileOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          }`}
        >
          <nav
            className={`overflow-hidden bg-cream ${
              mobileOpen ? "border-t border-line" : ""
            }`}
            aria-label="Mobile categories"
            aria-hidden={!mobileOpen || undefined}
            inert={!mobileOpen}
          >
            <ul
              className={`px-4 py-2 transition-opacity duration-300 ${
                mobileOpen ? "opacity-100" : "opacity-0"
              }`}
            >
              {NAV_LINKS.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    onClick={() => setMobileOpen(false)}
                    tabIndex={mobileOpen ? undefined : -1}
                    className={`block rounded-xl px-3 py-3 text-sm font-medium transition hover:bg-cream-deep ${
                      l.label === "Offer" ? "text-[#A33327]" : "text-ink"
                    }`}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      <MobileSearchOverlay
        open={mobileSearchOpen}
        onClose={() => setMobileSearchOpen(false)}
      />
    </header>
  );
}
