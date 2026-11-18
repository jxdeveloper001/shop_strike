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
  // Shutter nav: slides up (closes) on scroll down, slides back down
  // (opens) on scroll up. Always open near the top of the page.
  // After a flip, scroll events are ignored for 400ms: collapsing the
  // nav shifts the page and scroll-anchoring fires extra scroll events,
  // which would otherwise flip the nav straight back (feedback loop).
  const [navHidden, setNavHidden] = useState(false);
  const navHiddenRef = useRef(false);
  const lastYRef = useRef(0);
  const lockUntilRef = useRef(0);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    lastYRef.current = window.scrollY;
    const setHidden = (v: boolean) => {
      if (navHiddenRef.current === v) return;
      navHiddenRef.current = v;
      lockUntilRef.current = Date.now() + 400;
      setNavHidden(v);
    };
    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastYRef.current;
      lastYRef.current = y;
      if (Date.now() < lockUntilRef.current) return;
      if (y < 80) setHidden(false);
      else if (dy > 8) setHidden(true);
      else if (dy < -8) setHidden(false);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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

          <div className="hidden flex-1 md:block">{searchBox("search-desktop", boxRef)}</div>

          <div className="ml-auto flex items-center gap-0.5 sm:gap-1">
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

        {/* Secondary nav — shutter: collapses upward on scroll down,
            slides back down on scroll up. Main header row stays put. */}
        <div
          className={`grid border-t border-line/70 transition-[grid-template-rows] duration-300 ease-in-out ${
            navHidden ? "grid-rows-[0fr]" : "grid-rows-[1fr]"
          }`}
        >
          <nav
            className="overflow-hidden"
            aria-label="Categories"
            aria-hidden={navHidden || undefined}
            inert={navHidden}
          >
            <ul
              className={`mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 transition-opacity duration-300 [scrollbar-width:none] sm:px-6 lg:justify-center [&::-webkit-scrollbar]:hidden ${
                navHidden ? "pointer-events-none opacity-0" : "opacity-100"
              }`}
            >
              {NAV_LINKS.map((l) => (
                <li key={l.label} className="shrink-0">
                  <Link
                    href={l.href}
                    tabIndex={navHidden ? -1 : undefined}
                    className={`block rounded-full px-4 py-2.5 text-[13px] font-medium tracking-wide whitespace-nowrap transition hover:bg-cream-deep hover:text-chocolate ${
                      l.label === "Offer" ? "text-[#A33327]" : "text-ink/80"
                    }`}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {mobileOpen && (
          <nav className="border-t border-line bg-cream px-4 py-2 lg:hidden" aria-label="Mobile categories">
            <ul>
              {NAV_LINKS.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    onClick={() => setMobileOpen(false)}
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
        )}
      </div>

      <MobileSearchOverlay
        open={mobileSearchOpen}
        onClose={() => setMobileSearchOpen(false)}
      />
    </header>
  );
}
