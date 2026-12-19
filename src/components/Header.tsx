"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { X } from "lucide-react";
import { Icon } from "@iconify/react";
import { useStore } from "@/context/StoreContext";
import { useAuth } from "@/context/AuthContext";
import { formatBDT } from "@/data/products";
import { useCatalog, catalogSearch } from "@/context/CatalogContext";


export default function Header() {
  // The badge shows only the items added since the cart was last
  // viewed — it clears when the cart is opened and comes back on the
  // next add. The total cart count is only used for the label.
  const { cartBadgeCount, cartCount } = useStore();
  const { user, openLoginModal } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  const catalog = useCatalog();
  const { categories, settings } = catalog;
  // Nav links + logo come from Customize > Header / Logo (admin).
  const navLinks = settings.header.navLinks.filter((l) => l.enabled);
  const logoUrl = settings.logo.url ?? "/logo.png";
  const results = query.trim() ? catalogSearch(catalog, query).slice(0, 6) : [];
  // Header icons, rendered in the order (and only the ones) the admin
  // enabled in Customize > Header. Same buttons as before, just driven
  // by settings instead of hardcoded.
  const headerIcons = settings.header.icons.filter((i) => i.enabled);
  const iconEls: Record<string, React.ReactNode> = {
    // Search lives in the mobile bottom navigation now (2026-12-19);
    // the desktop search box above is unchanged, so no search icon here.
    search: null,
    cart: (
      <Link
        href="/cart"
        aria-label={
          cartBadgeCount > 0
            ? `Cart, ${cartBadgeCount} new items`
            : `Cart, ${cartCount} items`
        }
        className="relative rounded-full p-2.5 text-chocolate transition hover:bg-cream-deep"
      >
        <Icon icon="solar:cart-3-linear" width={23} height={23} />
        {cartBadgeCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-chocolate px-1 text-[11px] font-semibold text-white">
            {cartBadgeCount}
          </span>
        )}
      </Link>
    ),
    profile: user ? (
      <Link
        href="/account"
        aria-label={`Account, signed in as ${user.name}`}
        className="hidden rounded-full p-2.5 text-chocolate transition hover:bg-cream-deep md:block"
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
        className="hidden rounded-full p-2.5 text-chocolate transition hover:bg-cream-deep md:block"
      >
        <Icon icon="solar:user-linear" width={23} height={23} />
      </button>
    ),
  };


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

  // Mobile drawer: lock the page scroll while it is open.
  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  // The admin panel has its own shell — no storefront header there.
  // (Placed after every hook, so hook order never changes.)
  if (pathname?.startsWith("/admin")) return null;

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
        <div className="relative mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:gap-5 sm:px-6">
          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-full p-2 text-chocolate transition hover:bg-cream-deep lg:hidden"
          >
            <Icon icon="solar:hamburger-menu-linear" width={24} height={24} />
          </button>

          {/* Mobile: logo truly centered in the header (2026-12-19),
              hamburger left / cart right stay put. Desktop unchanged. */}
          <Link href="/" className="flex shrink-0 items-center max-md:absolute max-md:top-1/2 max-md:left-1/2 max-md:[transform:translate(-50%,-50%)]" aria-label="Shop Strike — home">
            <Image
              src={logoUrl}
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
            {navLinks.map((l) => (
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
            {headerIcons.map((icon) => (
              <Fragment key={icon.id}>{iconEls[icon.id]}</Fragment>
            ))}
          </div>
        </div>

      </div>

      {/* Mobile (hamburger) menu — a left side drawer over the page.
          It slides in from the left with the same 300ms shutter
          easing, takes a bit less than half the screen, and never
          pushes the page layout down. Tapping anywhere else (the
          backdrop), the X, or a link closes it. */}
      <div
        aria-hidden="true"
        onClick={() => setMobileOpen(false)}
        className={`fixed inset-0 z-50 bg-black/50 transition-opacity duration-300 ease-in-out lg:hidden ${
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <nav
        className={`fixed inset-y-0 left-0 z-50 flex w-[45%] max-w-[300px] flex-col bg-cream shadow-2xl transition-transform duration-300 ease-in-out lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Mobile categories"
        aria-hidden={!mobileOpen || undefined}
        inert={!mobileOpen}
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <Image
            src={logoUrl}
            alt="Shop Strike"
            width={120}
            height={47}
            className="h-8 w-auto"
          />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
            className="rounded-full p-2 text-chocolate transition hover:bg-cream-deep"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-y-auto">
        <ul className="px-3 py-2">
          {navLinks.map((l) => (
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
        {/* Real catalog categories in the sidebar (2026-12-19), dynamic
            from the catalog — skipping any already listed above as a nav
            link (e.g. Fresh Collection) so nothing shows twice. */}
        <div className="border-t border-line px-3 py-3">
          <p className="px-3 pb-2 text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">
            Categories
          </p>
          <ul>
            {categories
              .filter((c) => !navLinks.some((l) => l.href === `/category/${c.slug}`))
              .map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/category/${c.slug}`}
                    onClick={() => setMobileOpen(false)}
                    tabIndex={mobileOpen ? undefined : -1}
                    className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-ink transition hover:bg-cream-deep"
                  >
                    <Image
                      src={c.image}
                      alt=""
                      width={72}
                      height={72}
                      className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-line"
                    />
                    <span className="min-w-0 truncate">{c.name}</span>
                  </Link>
                </li>
              ))}
          </ul>
        </div>
        </div>
      </nav>

    </header>
  );
}
