"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "@/components/SmartImage";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Heart,
  Home,
  LayoutDashboard,
  LayoutGrid,
  LogIn,
  LogOut,
  Menu,
  Package,
  Percent,
  Search,
  ShoppingCart,
  Sparkles,
  Tag,
  User,
  X,
} from "lucide-react";
import dynamic from "next/dynamic";

// Interaction-only shutter: code-split out of the initial bundle,
// loaded on first open (2026-12-24 perf round).
const MobileSearchOverlay = dynamic(
  () => import("@/components/MobileSearchOverlay"),
  { ssr: false },
);
import { useStore } from "@/context/StoreContext";
import { useAuth } from "@/context/AuthContext";
import { formatBDT } from "@/lib/format";
import { useCatalog, catalogSearch } from "@/context/CatalogContext";


export default function Header() {
  // The badge shows only the items added since the cart was last
  // viewed — it clears when the cart is opened and comes back on the
  // next add. The total cart count is only used for the label.
  const { cartBadgeCount, cartCount } = useStore();
  const { user, openLoginModal, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchMounted, setSearchMounted] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  // PC category nav shutter (owner 2026-12-26): scrolling down closes
  // the nav row under the search bar like a shutter, scrolling up
  // opens it again, repeatably.
  const [navHidden, setNavHidden] = useState(false);
  const reduceMotion = useReducedMotion();
  const boxRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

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
  const profileItems = [
    { label: "Profile", href: "/account", Icon: User },
    { label: "Wishlist", href: "/wishlist", Icon: Heart },
    { label: "Track Order", href: "/account?tab=orders", Icon: Package },
  ];
  const promptSignIn = () => {
    setProfileOpen(false);
    openLoginModal();
  };
  // Sidebar (2026-12-25): premium drawer modelled on the Lifey
  // project's sidebar — welcome panel with hairline boutique frame,
  // customer/guest card, and rows whose icon sits in a soft cream
  // disc with a chevron that nudges forward on hover. Adapted to
  // Shop Strike's coffee/cream/gold theme; links stay the real
  // admin-driven nav links + dynamic catalog categories.
  const navIcon = (label: string) => {
    const l = label.toLowerCase();
    if (l.includes("offer") || l.includes("sale")) return Percent;
    if (l.includes("fresh") || l.includes("new")) return Sparkles;
    if (l.includes("shop") || l.includes("all")) return LayoutGrid;
    if (l.includes("home")) return Home;
    return Tag;
  };
  const iconEls: Record<string, React.ReactNode> = {
    // Search icon is back in the mobile header (2026-12-24): it lowers
    // the same shutter search as the bottom-nav Search tab. Desktop
    // keeps its centered search box, so the icon is mobile-only.
    search: (
      <button
        type="button"
        onClick={() => {
          setSearchMounted(true);
          setMobileSearchOpen(true);
        }}
        aria-label="Search products"
        className="rounded-full p-2.5 text-chocolate transition hover:bg-cream-deep active:scale-95 md:hidden"
      >
        <Search className="h-[23px] w-[23px]" strokeWidth={1.8} />
      </button>
    ),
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
        <ShoppingCart className="h-[23px] w-[23px]" strokeWidth={1.8} />
        {cartBadgeCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-chocolate px-1 text-[11px] font-semibold text-white">
            {cartBadgeCount}
          </span>
        )}
      </Link>
    ),
    // Profile dropdown (desktop; mobile profile lives in the bottom
    // nav): drops from underneath the icon with Profile / Wishlist /
    // Track Order, Sign Out when signed in, and a sign-in prompt
    // before any protected feature when signed out.
    profile: (
      <div ref={profileRef} className="relative hidden md:block">
        <button
          type="button"
          onClick={() => setProfileOpen((v) => !v)}
          aria-haspopup="menu"
          aria-expanded={profileOpen}
          aria-label={user ? `Account menu, signed in as ${user.name}` : "Account menu"}
          className="flex items-center gap-0.5 rounded-full p-2.5 text-chocolate transition hover:bg-cream-deep"
        >
          {user ? (
            <span className="flex h-[23px] w-[23px] items-center justify-center rounded-full bg-chocolate text-sm font-bold text-white">
              {user.name.charAt(0)}
            </span>
          ) : (
            <User className="h-[23px] w-[23px]" strokeWidth={1.8} />
          )}
          <ChevronDown
            aria-hidden="true"
            className={`h-3.5 w-3.5 text-muted transition-transform duration-200 ${profileOpen ? "rotate-180" : ""}`}
          />
        </button>
        <AnimatePresence>
          {profileOpen && (
            <motion.div
              role="menu"
              aria-label="Account"
              initial={{ opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: reduceMotion ? 0 : 0.18, ease: "easeOut" }}
              className="absolute top-[calc(100%+10px)] right-0 z-50 w-64 origin-top-right overflow-hidden rounded-2xl border border-line bg-white shadow-xl shadow-chocolate/15"
            >
              {user ? (
                <div className="flex items-center gap-3 border-b border-line bg-cream px-4 py-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-chocolate text-base font-bold text-white">
                    {user.name.charAt(0)}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-ink">
                      {user.name}
                    </span>
                    <span className="block truncate text-xs text-muted">{user.email}</span>
                  </span>
                </div>
              ) : (
                <div className="border-b border-line bg-cream px-4 py-3.5">
                  <p className="font-heading text-[19px] leading-none font-semibold text-chocolate">
                    Welcome to Shop Strike
                  </p>
                  <p className="mt-1.5 text-xs text-muted">
                    Sign in to view your profile, wishlist and orders.
                  </p>
                  <button
                    type="button"
                    onClick={promptSignIn}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-chocolate px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-chocolate-soft"
                  >
                    <LogIn className="h-4 w-4" /> Sign In
                  </button>
                </div>
              )}
              <ul className="p-1.5">
                {profileItems.map(({ label, href, Icon: ItemIcon }) => (
                  <li key={label}>
                    {user ? (
                      <Link
                        href={href}
                        role="menuitem"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink transition hover:bg-cream"
                      >
                        <ItemIcon className="h-[18px] w-[18px] text-cocoa" />
                        {label}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={promptSignIn}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-ink transition hover:bg-cream"
                      >
                        <ItemIcon className="h-[18px] w-[18px] text-cocoa" />
                        {label}
                      </button>
                    )}
                  </li>
                ))}
                {user && (
                  <li className="mt-1 border-t border-line pt-1">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={async () => {
                        setProfileOpen(false);
                        await logout();
                        router.refresh();
                      }}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[#A33327] transition hover:bg-[#A33327]/5"
                    >
                      <LogOut className="h-[18px] w-[18px]" />
                      Sign Out
                    </button>
                  </li>
                )}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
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

  // Profile dropdown: outside click or Escape closes it.
  useEffect(() => {
    if (!profileOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setProfileOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [profileOpen]);

  // Nav shutter: passive scroll listener, rAF-throttled, direction
  // hysteresis so it never flickers — hide only after scrolling down
  // past the header, show on any real scroll up or near the top.
  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    // Closing/opening the shutter changes the sticky header's height,
    // which shifts scrollY by itself — ignore direction for a beat
    // after each toggle or that self-shift reopens it (oscillation).
    let lockUntil = 0;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const y = window.scrollY;
        if (performance.now() < lockUntil) {
          lastY = y;
          return;
        }
        const delta = y - lastY;
        if (y < 80) {
          setNavHidden(false);
          lastY = y;
        } else if (delta > 6) {
          setNavHidden(true);
          lockUntil = performance.now() + 400;
          lastY = y;
        } else if (delta < -6) {
          setNavHidden(false);
          lockUntil = performance.now() + 400;
          lastY = y;
        }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Route change closes the dropdown and the mobile shutter.
  useEffect(() => {
    const t = setTimeout(() => {
      setProfileOpen(false);
      setMobileSearchOpen(false);
    }, 0);
    return () => clearTimeout(t);
  }, [pathname]);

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
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-muted"
        strokeWidth={1.8}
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
                      cdnWidth={96}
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
      <div className="border-b border-line bg-cream/90 shadow-[0_10px_30px_-24px_rgba(59,35,20,0.55)] backdrop-blur-md">
        {/* Desktop (2026-12-24): logo left, search bar in the EXACT
            center, account/cart icons right — a 1fr / auto / 1fr grid
            keeps the search centered on the viewport no matter how
            wide the side clusters are. The nav letters move to their
            own centered row underneath (they cannot share the row
            with a centered search at 1280 without overlapping it).
            Mobile: hamburger left, logo centered, search + cart right. */}
        <div className="relative mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 md:grid md:grid-cols-[1fr_auto_1fr] md:gap-4">
          <div className="flex items-center gap-1 md:justify-self-start">
            <button
              type="button"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
              className="rounded-full p-2 text-chocolate transition hover:bg-cream-deep lg:hidden"
            >
              <Menu className="h-6 w-6" strokeWidth={1.8} />
            </button>
            {/* Mobile: logo truly centered in the header (2026-12-19),
                hamburger left / search+cart right stay put. */}
            <Link href="/" className="flex shrink-0 items-center max-md:absolute max-md:top-1/2 max-md:left-1/2 max-md:[transform:translate(-50%,-50%)]" aria-label="Shop Strike — home">
              <Image
                src={logoUrl}
                alt="Shop Strike"
                width={128}
                height={50}
                priority
                className="h-10 w-auto sm:h-11"
              />
            </Link>
          </div>

          <div data-search-bar className="hidden w-[min(460px,42vw)] md:block md:justify-self-center">
            {searchBox("search-desktop", boxRef)}
          </div>

          <div className="ml-auto flex items-center gap-0.5 sm:gap-1 md:ml-0 md:justify-self-end">
            {headerIcons.map((icon) => (
              <Fragment key={icon.id}>{iconEls[icon.id]}</Fragment>
            ))}
          </div>
        </div>

        {/* Nav letters: centered row under the search (desktop only —
            on mobile they live in the hamburger menu). Chocolate
            letters; a line grows in under the letter on hover.
            Shutter (owner 2026-12-26): the row rolls up closed on
            scroll down and rolls back down on scroll up — grid-rows
            1fr→0fr + inner slide, transform/opacity only, no jank. */}
        <div
          data-nav-shutter={navHidden ? "closed" : "open"}
          className={`hidden transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none lg:grid ${
            navHidden ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100"
          }`}
        >
          <div className="min-h-0 overflow-hidden">
            <nav
              className={`flex items-center justify-center gap-1 border-t border-line/60 px-6 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                navHidden ? "-translate-y-full" : "translate-y-0"
              }`}
              aria-label="Categories"
              aria-hidden={navHidden || undefined}
            >
              {navLinks.map((l) => (
                <Link
                  key={l.label}
                  href={l.href}
                  tabIndex={navHidden ? -1 : undefined}
                  className="group relative px-3.5 py-2.5 text-[13px] font-medium tracking-wide whitespace-nowrap text-chocolate transition"
                >
                  {l.label}
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3.5 bottom-1 h-[2px] origin-center rounded-full bg-gradient-to-r from-tan via-gold to-tan transition-transform duration-300 [transform:scaleX(0)] group-hover:[transform:scaleX(1)]"
                  />
                </Link>
              ))}
            </nav>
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
        className={`fixed inset-y-0 left-0 z-50 flex w-[310px] max-w-[86vw] flex-col overflow-hidden bg-cream shadow-[24px_0_48px_-24px_rgba(59,35,20,0.55)] transition-transform duration-300 ease-in-out lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Mobile categories"
        aria-hidden={!mobileOpen || undefined}
        inert={!mobileOpen}
      >
        {/* Welcome panel — Lifey sidebar structure in Shop Strike
            coffee/cream/gold: warm gradient, hairline boutique frame,
            ghost "S" watermark, customer/guest card. Stays put; only
            the menu below scrolls. */}
        <div className="relative shrink-0 overflow-hidden border-b border-sand bg-[linear-gradient(165deg,#f7f0e2_0%,#f1e6d2_55%,#ead9ba_100%)] px-5 pt-5 pb-5">
          <span aria-hidden="true" className="font-heading pointer-events-none absolute -right-1 -bottom-12 text-[160px] leading-none font-semibold text-chocolate/[0.06] italic select-none">S</span>
          <span aria-hidden="true" className="pointer-events-none absolute inset-[7px] rounded-[16px] border border-tan/50" />
          <div className="relative">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[9px] font-bold tracking-[0.34em] text-gold">SHOP STRIKE · LEATHER CO.</p>
                <p className="font-heading mt-1.5 text-[26px] leading-tight font-semibold text-chocolate">
                  Welcome to <span className="italic">Shop Strike</span>
                </p>
                <span className="mt-2.5 flex items-center gap-2" aria-hidden="true">
                  <span className="h-px w-9 bg-tan" />
                  <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
                  <span className="h-px w-4 bg-tan" />
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-sand bg-cream-card/80 text-cocoa transition duration-200 hover:bg-cream-card hover:text-chocolate active:scale-90"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {user ? (
              <>
                <div className="mt-4 flex items-center gap-3.5 rounded-2xl border border-sand bg-cream-card/95 p-3.5 shadow-[0_14px_28px_-18px_rgba(59,35,20,0.45)]">
                  <span className="relative shrink-0">
                    <span aria-hidden="true" className="font-heading flex h-[52px] w-[52px] items-center justify-center rounded-full bg-chocolate text-[21px] font-semibold text-cream italic ring-1 ring-tan ring-offset-2 ring-offset-cream-card">
                      {user.name.trim().charAt(0).toUpperCase() || "S"}
                    </span>
                    <span aria-hidden="true" className="absolute right-0 -bottom-0.5 h-2 w-2 rotate-45 bg-gold" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-heading truncate text-[18px] leading-tight font-semibold text-chocolate">{user.name}</p>
                    <p className="mt-0.5 truncate text-[12.5px] text-muted">{user.email}</p>
                    <span className="mt-1.5 inline-block rounded-full bg-cream-deep px-2 py-[3px] text-[8.5px] leading-none font-bold tracking-[0.2em] text-cocoa-light">
                      SHOP STRIKE MEMBER
                    </span>
                  </div>
                </div>
                <div className="mt-3 flex gap-2.5">
                  <Link
                    href="/account"
                    onClick={() => setMobileOpen(false)}
                    className="flex h-11 flex-[1.35] items-center justify-center gap-2 rounded-full bg-chocolate text-sm font-semibold text-cream shadow-[0_12px_22px_-12px_rgba(59,35,20,0.6)] transition duration-200 hover:bg-chocolate-soft active:scale-[0.97]"
                  >
                    <LayoutDashboard className="h-[15px] w-[15px]" /> My Account
                  </Link>
                  <button
                    type="button"
                    onClick={async () => {
                      setMobileOpen(false);
                      await logout();
                      router.refresh();
                    }}
                    className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full border border-tan bg-cream-card/60 text-sm font-semibold text-cocoa transition duration-200 hover:bg-cream-card hover:text-chocolate active:scale-[0.97]"
                  >
                    <LogOut className="h-[15px] w-[15px]" /> Sign Out
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="mt-4 flex items-center gap-3.5 rounded-2xl border border-sand bg-cream-card/95 p-3.5 shadow-[0_14px_28px_-18px_rgba(59,35,20,0.45)]">
                  <span aria-hidden="true" className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full border border-dashed border-tan bg-cream-deep text-gold">
                    <User className="h-[22px] w-[22px]" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-heading text-[17px] leading-tight font-semibold text-chocolate">Browsing as a guest</p>
                    <p className="mt-1 text-[12.5px] leading-snug text-muted">
                      Sign in for your orders, wishlist and account.
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      openLoginModal();
                    }}
                    className="flex h-11 flex-[1.35] items-center justify-center gap-2 rounded-full bg-chocolate text-sm font-semibold text-cream shadow-[0_12px_22px_-12px_rgba(59,35,20,0.6)] transition duration-200 hover:bg-chocolate-soft active:scale-[0.97]"
                  >
                    Sign In <ArrowRight className="h-[15px] w-[15px]" />
                  </button>
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex h-11 flex-1 items-center justify-center rounded-full border border-tan bg-cream-card/60 text-sm font-semibold text-cocoa transition duration-200 hover:bg-cream-card hover:text-chocolate active:scale-[0.97]"
                  >
                    Register
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <ul className="py-2.5">
            <li>
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                tabIndex={mobileOpen ? undefined : -1}
                className="group mx-2.5 flex w-[calc(100%-20px)] items-center gap-3 rounded-2xl px-2.5 py-1.5 transition-colors duration-200 hover:bg-cream-deep active:bg-sand/60"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-cream-deep text-cocoa transition duration-200 group-hover:border-sand group-hover:bg-cream-card group-hover:shadow-[0_6px_14px_-8px_rgba(59,35,20,0.4)]">
                  <Home className="h-5 w-5" strokeWidth={1.8} />
                </span>
                <span className="flex-1 text-[15px] font-medium text-ink">Home</span>
                <ChevronRight className="h-[17px] w-[17px] shrink-0 text-tan transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            </li>
            {navLinks.map((l) => {
              const Icon = navIcon(l.label);
              const offer = l.label === "Offer";
              return (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    onClick={() => setMobileOpen(false)}
                    tabIndex={mobileOpen ? undefined : -1}
                    className="group mx-2.5 flex w-[calc(100%-20px)] items-center gap-3 rounded-2xl px-2.5 py-1.5 transition-colors duration-200 hover:bg-cream-deep active:bg-sand/60"
                  >
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-cream-deep transition duration-200 group-hover:border-sand group-hover:bg-cream-card group-hover:shadow-[0_6px_14px_-8px_rgba(59,35,20,0.4)] ${offer ? "text-[#A33327]" : "text-cocoa"}`}
                    >
                      <Icon className="h-5 w-5" strokeWidth={1.8} />
                    </span>
                    <span className={`flex-1 text-[15px] font-medium ${offer ? "text-[#A33327]" : "text-ink"}`}>
                      {l.label}
                    </span>
                    <ChevronRight className="h-[17px] w-[17px] shrink-0 text-tan transition-transform duration-200 group-hover:translate-x-0.5" />
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Real catalog categories, dynamic — skipping any already
              listed above as a nav link so nothing shows twice. */}
          <div aria-hidden="true" className="mx-5 border-t border-line" />
          <div className="flex items-center gap-3 px-5 pt-3.5 pb-1.5">
            <p className="text-[10px] font-bold tracking-[0.28em] text-gold">COLLECTIONS</p>
            <span aria-hidden="true" className="h-px flex-1 bg-line" />
            <span aria-hidden="true" className="h-1 w-1 rotate-45 bg-tan" />
          </div>
          <ul className="pb-5">
            {categories
              .filter((c) => !navLinks.some((l) => l.href === `/category/${c.slug}`))
              .map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/category/${c.slug}`}
                    onClick={() => setMobileOpen(false)}
                    tabIndex={mobileOpen ? undefined : -1}
                    className="group mx-2.5 flex w-[calc(100%-20px)] items-center gap-3 rounded-2xl px-2.5 py-1.5 transition-colors duration-200 hover:bg-cream-deep active:bg-sand/60"
                  >
                    <Image
                      cdnWidth={144}
                      src={c.image}
                      alt=""
                      width={72}
                      height={72}
                      className="h-10 w-10 shrink-0 rounded-full object-cover ring-1 ring-line transition duration-200 group-hover:ring-tan"
                    />
                    <span className="min-w-0 flex-1 truncate text-[15px] font-medium text-ink">{c.name}</span>
                    <ChevronRight className="h-[17px] w-[17px] shrink-0 text-tan transition-transform duration-200 group-hover:translate-x-0.5" />
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      </nav>

      {searchMounted && (
        <MobileSearchOverlay
          open={mobileSearchOpen}
          onClose={() => setMobileSearchOpen(false)}
        />
      )}
    </header>
  );
}
