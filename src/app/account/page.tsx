"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "@/components/SmartImage";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  Minus,
  Package,
  Pencil,
  Plus,
  Settings,
  ShoppingBag,
  Trash2,
  Truck,
  User,
  X,
} from "lucide-react";
import { formatBDT } from "@/lib/format";
import { useCatalog, catalogProduct } from "@/context/CatalogContext";
import { useStore } from "@/context/StoreContext";
import { useAuth } from "@/context/AuthContext";
import OrderCard from "@/components/OrderCard";

type Tab = "profile" | "wishlist" | "cart" | "orders" | "settings";

const TABS: { key: Tab; label: string; icon: typeof User }[] = [
  { key: "profile", label: "Profile", icon: User },
  { key: "wishlist", label: "Wishlist", icon: Bookmark },
  { key: "cart", label: "Cart", icon: ShoppingBag },
  { key: "orders", label: "Orders", icon: Package },
  { key: "settings", label: "Settings", icon: Settings },
];

const PROFILE_KEY = "shop-strike-profile";
const SETTINGS_KEY = "shop-strike-settings";

type ProfileExtras = { phone: string; address: string };
type Prefs = { orderEmail: boolean; orderSms: boolean; newsletter: boolean };

const DEFAULT_PREFS: Prefs = { orderEmail: true, orderSms: false, newsletter: true };

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? ({ ...fallback, ...JSON.parse(raw) } as T) : fallback;
  } catch {
    return fallback;
  }
}

// Guests shop without an account: the profile shows "Guest User" with
// the same sidebar design, the guest's cart/wishlist and the orders
// placed from this browser. No registration is required to see it.
export default function AccountPage() {
  const { user, logout, openLoginModal, supabaseConfigured } = useAuth();
  const { wishlist, toggleWishlist, addToCart, cart, setQty, removeFromCart, cartSubtotal, cartCount, showToast, orders, storageAvailable, justPlacedOrderNo, clearJustPlaced } =
    useStore();
  const catalog = useCatalog();
  const [tab, setTab] = useState<Tab>("profile");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [phone, setPhone] = useState("");
  const [birthday, setBirthday] = useState("");
  const [address, setAddress] = useState("");
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  // null = unknown yet, true = saved to the Google account, false = device only.
  const [profileSynced, setProfileSynced] = useState<boolean | null>(null);
  // The "Thank you, {name}!" popup: shows for 5 seconds after the
  // order is confirmed, then disappears — it is not permanent.
  const [showThanks, setShowThanks] = useState(false);

  // Deep link: /account?tab=orders opens the Orders tab (used after
  // placing an order, so the fresh order shows in the order section).
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const requested = new URLSearchParams(window.location.search).get("tab");
        if (
          requested === "profile" ||
          requested === "wishlist" ||
          requested === "cart" ||
          requested === "orders" ||
          requested === "settings"
        ) {
          setTab(requested);
        }
      } catch {
        /* ignore a malformed query string */
      }
    }, 0);
    return () => clearTimeout(t);
  }, []);

  // The thank-you popup lives for 5 seconds, then goes away on its own.
  useEffect(() => {
    if (!showThanks) return;
    const t = setTimeout(() => setShowThanks(false), 5000);
    return () => clearTimeout(t);
  }, [showThanks]);

  // After an order is placed, the Orders tab shows the 5-second
  // "Thank you, {name}!" popup once. The flag is consumed exactly
  // once (so it never reappears), and an order older than a minute
  // gets no popup — just the order list. (Deferred, as elsewhere in
  // the app — no synchronous setState-in-effect.)
  useEffect(() => {
    if (tab !== "orders" || !justPlacedOrderNo) return;
    const latest = orders[0];
    if (!latest) return; // orders not hydrated yet — retry when they load
    const t = setTimeout(() => {
      clearJustPlaced();
      if (latest.orderNo !== justPlacedOrderNo) return;
      if (Date.now() - new Date(latest.date).getTime() > 60000) return;
      setShowThanks(true);
    }, 0);
    return () => clearTimeout(t);
  }, [tab, justPlacedOrderNo, orders, clearJustPlaced]);

  // Hydration-safe: load device-saved profile + prefs after mount.
  // Signed-in users also try the server profile (/api/profile); when it
  // answers, its phone/address win over the device copy.
  useEffect(() => {
    const t = setTimeout(() => {
      const p = load<ProfileExtras>(PROFILE_KEY, { phone: "", address: "" });
      setPhone(p.phone);
      setAddress(p.address);
      setPrefs(load<Prefs>(SETTINGS_KEY, DEFAULT_PREFS));
      if (user) {
        if (user.birthday) setBirthday(user.birthday);
        if (user.phone) setPhone((prev) => prev || user.phone || "");
        fetch("/api/profile")
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => {
            if (!data?.profile) return;
            if (data.profile.phone) setPhone(data.profile.phone);
            if (data.profile.birthday) setBirthday(data.profile.birthday);
            if (Array.isArray(data.profile.addresses) && data.profile.addresses[0]) {
              setAddress(data.profile.addresses[0]);
            }
            setProfileSynced(true);
          })
          .catch(() => {
            /* server profile unavailable — device copy stays */
          });
      }
    }, 0);
    return () => clearTimeout(t);
  }, [user]);

  const savedItems = wishlist
    .map((id) => catalogProduct(catalog, id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const cartLines = cart
    .map((item) => ({ item, product: catalogProduct(catalog, item.id) }))
    .filter((l): l is { item: (typeof cart)[number]; product: NonNullable<typeof l["product"]> } =>
      Boolean(l.product),
    );

  const saveProfile = async () => {
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify({ phone, address }));
    } catch {
      /* storage unavailable */
    }
    if (!user) {
      showToast("Profile saved on this device");
      return;
    }
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: user.name,
          phone,
          birthday: birthday || null,
          addresses: address.trim() ? [address.trim()] : [],
        }),
      });
      if (res.ok) {
        setProfileSynced(true);
        showToast("Profile saved to your account");
      } else {
        setProfileSynced(false);
        showToast("Profile saved on this device");
      }
    } catch {
      setProfileSynced(false);
      showToast("Profile saved on this device");
    }
  };

  const setPref = (key: keyof Prefs) => {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable */
    }
  };

  const displayName = user ? user.name : "Guest User";
  const displayEmail = user ? user.email || user.phone || "Signed in" : "Not signed in";

  // Account redesign (2026-12-25): Lifey account STRUCTURE — welcome
  // band, stats strip, quick actions, sidebar + mobile account bar
  // with drawer, radius-20 cards — in Shop Strike's own coffee /
  // cream / gold premium look (not a same-to-same copy). All data
  // and actions are the real existing ones.
  const badgeFor = (key: Tab) =>
    key === "wishlist" ? savedItems.length : key === "cart" ? cartCount : key === "orders" ? orders.length : 0;
  const navRow = (t: (typeof TABS)[number]) => (
    <button
      key={t.key}
      type="button"
      onClick={() => {
        setTab(t.key);
        setDrawerOpen(false);
      }}
      aria-current={tab === t.key ? "page" : undefined}
      className={`flex h-[52px] w-full items-center gap-3 rounded-[14px] px-4 text-left text-[15px] transition-colors ${
        tab === t.key
          ? "bg-cream-deep font-semibold text-chocolate"
          : "text-cocoa hover:bg-cream"
      }`}
    >
      <span aria-hidden="true" className="flex w-6 shrink-0 justify-center">
        <t.icon className="h-5 w-5" strokeWidth={1.8} />
      </span>
      <span className="flex-1">{t.label}</span>
      {badgeFor(t.key) > 0 && (
        <span className="rounded-full bg-cream-deep px-2 py-0.5 text-xs font-semibold text-chocolate ring-1 ring-line">
          {badgeFor(t.key)}
        </span>
      )}
    </button>
  );
  const firstName = displayName.trim().split(/\s+/)[0] || displayName;
  const stats = [
    { label: "Orders", value: String(orders.length), icon: Package, go: () => setTab("orders" as Tab) },
    { label: "Saved", value: String(savedItems.length), icon: Bookmark, go: () => setTab("wishlist" as Tab) },
    { label: "In Cart", value: String(cartCount), icon: ShoppingBag, go: () => setTab("cart" as Tab) },
    { label: "Address", value: address.trim() ? "1" : "0", icon: MapPin, go: () => setTab("profile" as Tab) },
  ];
  const quickActions = [
    { label: "Edit Profile", hint: "Phone, birthday & address", icon: Pencil, go: () => setTab("profile" as Tab) },
    { label: "My Orders", hint: "Your orders, newest first", icon: Package, go: () => setTab("orders" as Tab) },
    { label: "Track Order", hint: "Follow your parcel to your door", icon: Truck, go: () => setTab("orders" as Tab) },
    { label: "Settings", hint: "Order updates & offers", icon: Settings, go: () => setTab("settings" as Tab) },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 pb-14 sm:px-6 lg:pt-8">
      <div className="grid items-start gap-8 lg:grid-cols-[272px_1fr]">
        {/* Desktop sidebar */}
        <aside className="sticky top-36 hidden overflow-hidden rounded-[20px] border border-line bg-cream-card shadow-[0_12px_32px_-20px_rgba(59,35,20,0.4)] lg:block">
          <div className="flex items-center gap-3 border-b border-line bg-cream-deep/70 px-5 py-5">
            <span aria-hidden="true" className="font-heading flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-chocolate text-[19px] font-semibold text-cream italic">
              {displayName.charAt(0)}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[15px] font-semibold text-chocolate">{displayName}</span>
              <span className="block truncate text-[13px] text-muted">{displayEmail}</span>
            </span>
          </div>
          <nav className="space-y-1 p-3" aria-label="Account">
            {TABS.map((t) => navRow(t))}
            {user ? (
              <button
                type="button"
                onClick={logout}
                className="flex h-[52px] w-full items-center gap-3 rounded-[14px] px-4 text-left text-[15px] text-[#A33327] transition-colors hover:bg-cream"
              >
                <span aria-hidden="true" className="flex w-6 shrink-0 justify-center">
                  <LogOut className="h-5 w-5" strokeWidth={1.8} />
                </span>
                <span className="flex-1">Log out</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={openLoginModal}
                className="flex h-[52px] w-full items-center gap-3 rounded-[14px] px-4 text-left text-[15px] font-semibold text-chocolate transition-colors hover:bg-cream"
              >
                <span aria-hidden="true" className="flex w-6 shrink-0 justify-center">
                  <LogIn className="h-5 w-5" strokeWidth={1.8} />
                </span>
                <span className="flex-1">Sign In / Sign Up</span>
              </button>
            )}
          </nav>
        </aside>

        {/* Content */}
        <div className="min-w-0">
          {/* Mobile account bar + drawer navigation */}
          <div className="mb-5 flex items-center gap-3 rounded-[20px] border border-line bg-cream-card px-4 py-3 shadow-[0_12px_32px_-20px_rgba(59,35,20,0.4)] lg:hidden">
            <span aria-hidden="true" className="font-heading flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-chocolate text-[17px] font-semibold text-cream italic">
              {displayName.charAt(0)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[15px] font-semibold text-chocolate">{displayName}</span>
              <span className="block truncate text-[13px] text-muted">{displayEmail}</span>
            </span>
            <button
              type="button"
              aria-label="Open account menu"
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen(true)}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cream-deep text-chocolate"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
          {drawerOpen && (
            <div className="fixed inset-0 z-[80] flex flex-col bg-cream-card lg:hidden" role="dialog" aria-modal="true" aria-label="Account menu">
              <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-5">
                <span className="font-heading text-[22px] font-semibold text-chocolate italic">Shop Strike</span>
                <button
                  type="button"
                  aria-label="Close account menu"
                  onClick={() => setDrawerOpen(false)}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-cream-deep text-chocolate"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav aria-label="Account" className="space-y-1 overflow-y-auto p-4">
                {TABS.map((t) => navRow(t))}
                {user ? (
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      logout();
                    }}
                    className="flex h-[52px] w-full items-center gap-3 rounded-[14px] px-4 text-left text-[15px] text-[#A33327] transition-colors hover:bg-cream"
                  >
                    <span aria-hidden="true" className="flex w-6 shrink-0 justify-center">
                      <LogOut className="h-5 w-5" strokeWidth={1.8} />
                    </span>
                    <span className="flex-1">Log out</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      openLoginModal();
                    }}
                    className="flex h-[52px] w-full items-center gap-3 rounded-[14px] px-4 text-left text-[15px] font-semibold text-chocolate transition-colors hover:bg-cream"
                  >
                    <span aria-hidden="true" className="flex w-6 shrink-0 justify-center">
                      <LogIn className="h-5 w-5" strokeWidth={1.8} />
                    </span>
                    <span className="flex-1">Sign In / Sign Up</span>
                  </button>
                )}
              </nav>
            </div>
          )}
          {tab === "profile" && (
            <>
              {/* Editorial welcome band (Lifey structure, Shop Strike coffee) */}
              <section aria-label="Welcome" className="fx-pattern-dark relative overflow-hidden rounded-[24px] px-6 py-7 text-cream md:px-9 md:py-9">
                <span aria-hidden="true" className="font-heading pointer-events-none absolute -right-3 -bottom-14 text-[190px] leading-none font-semibold text-cream/[0.07] italic select-none md:text-[240px]">S</span>
                <div className="relative">
                  <p className="text-[11px] font-bold tracking-[0.32em] text-tan uppercase">
                    {user ? "Shop Strike Member" : "Guest Account"}
                  </p>
                  <div className="mt-5 flex items-center gap-4 md:gap-5">
                    <span aria-hidden="true" className="font-heading flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-cream-deep text-[28px] font-semibold text-chocolate italic ring-1 ring-tan ring-offset-4 ring-offset-chocolate md:h-[72px] md:w-[72px] md:text-[32px]">
                      {displayName.charAt(0)}
                    </span>
                    <div className="min-w-0">
                      <h1 className="font-heading text-[30px] leading-[1.08] font-semibold break-words md:text-[42px]">
                        {user ? <>Welcome back, <span className="italic">{firstName}</span></> : <>Welcome, <span className="italic">Guest</span></>}
                      </h1>
                      <p className="mt-2 truncate text-[14px] text-cream/75">{displayEmail}</p>
                    </div>
                  </div>
                  <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-cream/15 pt-4 text-[13px] text-tan">
                    <span>{user ? (user.email ? "Signed in" : "Signed in with phone") : "Shopping as a guest on this device"}</span>
                    {phone && <span aria-hidden="true" className="h-1 w-1 rounded-full bg-tan/60" />}
                    {phone && <span>{phone}</span>}
                  </div>
                </div>
              </section>

              {/* Real stats strip */}
              <section aria-label="Your Shop Strike at a glance" className="mt-5 overflow-hidden rounded-[20px] border border-line bg-line">
                <div className="grid grid-cols-2 gap-px md:grid-cols-4">
                  {stats.map((stat) => (
                    <button
                      key={stat.label}
                      type="button"
                      onClick={stat.go}
                      aria-label={`${stat.label}: ${stat.value}`}
                      className="group bg-cream-card px-5 py-5 text-left transition-colors hover:bg-cream"
                    >
                      <span className="flex items-center justify-between text-gold">
                        <stat.icon className="h-4 w-4" />
                        <ArrowRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
                      </span>
                      <span className="font-heading mt-2 block text-[36px] leading-none font-semibold text-chocolate">{stat.value}</span>
                      <span className="mt-1.5 block text-[11px] font-bold tracking-[0.18em] text-muted uppercase">{stat.label}</span>
                    </button>
                  ))}
                </div>
              </section>

              {/* Quick actions */}
              <section aria-label="Quick actions" className="mt-8">
                <div className="flex items-center gap-4">
                  <h2 className="font-heading text-[24px] font-semibold whitespace-nowrap text-chocolate md:text-[28px]">
                    Quick <span className="italic">actions</span>
                  </h2>
                  <span aria-hidden="true" className="h-px flex-1 bg-sand" />
                </div>
                <div className="mt-4 grid grid-cols-1 gap-3.5 min-[480px]:grid-cols-2">
                  {quickActions.map((item, i) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={item.go}
                      className="group relative overflow-hidden rounded-[20px] border border-line bg-cream-card p-5 text-left transition-colors duration-300 hover:border-chocolate hover:bg-chocolate active:scale-[0.99]"
                    >
                      <span aria-hidden="true" className="font-heading absolute top-4 right-5 text-[15px] text-tan italic">
                        0{i + 1}
                      </span>
                      <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-full bg-cream-deep text-chocolate transition-colors duration-300 group-hover:bg-cream">
                        <item.icon className="h-5 w-5" strokeWidth={1.8} />
                      </span>
                      <span className="font-heading mt-4 block text-[20px] leading-snug font-semibold text-chocolate transition-colors duration-300 group-hover:text-cream">
                        {item.label}
                      </span>
                      <span className="mt-1 block text-[13px] text-muted transition-colors duration-300 group-hover:text-cream/75">
                        {item.hint}
                      </span>
                    </button>
                  ))}
                </div>
              </section>

            <section className="mt-8 rounded-[20px] border border-line bg-cream-card p-6 shadow-[0_12px_32px_-20px_rgba(59,35,20,0.4)] sm:p-8">
              <h2 className="font-heading text-[26px] leading-none font-semibold text-chocolate">
                My <span className="italic">Profile</span>
              </h2>

              {!user && (
                <p className="mt-6 rounded-[16px] border border-line bg-cream px-4 py-3 text-sm leading-relaxed text-muted">
                  {supabaseConfigured
                    ? "Sign in to sync your cart and wishlist across devices and save addresses to your account — your guest items move with you."
                    : "Sign-in will be connected soon. Until then, everything works as a guest on this device."}
                </p>
              )}

              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="profile-name" className="text-sm font-medium text-ink">
                    Name
                  </label>
                  <input
                    id="profile-name"
                    value={displayName}
                    readOnly
                    className="mt-1.5 w-full h-12 rounded-[10px] border border-line bg-cream px-4 text-sm text-muted focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="profile-email" className="text-sm font-medium text-ink">
                    Email
                  </label>
                  <input
                    id="profile-email"
                    value={displayEmail}
                    readOnly
                    className="mt-1.5 w-full h-12 rounded-[10px] border border-line bg-cream px-4 text-sm text-muted focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="profile-phone" className="text-sm font-medium text-ink">
                    Phone Number
                  </label>
                  <input
                    id="profile-phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+880 1XXX-XXXXXX"
                    type="tel"
                    className="mt-1.5 w-full h-12 rounded-[10px] border border-line bg-white px-4 text-sm text-ink focus:border-cocoa focus:ring-2 focus:ring-tan/40 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="profile-birthday" className="text-sm font-medium text-ink">
                    Birthday
                  </label>
                  <input
                    id="profile-birthday"
                    value={birthday}
                    onChange={(e) => setBirthday(e.target.value)}
                    type="date"
                    className="mt-1.5 w-full h-12 rounded-[10px] border border-line bg-white px-4 text-sm text-ink focus:border-cocoa focus:ring-2 focus:ring-tan/40 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="profile-address" className="text-sm font-medium text-ink">
                    Address
                  </label>
                  <textarea
                    id="profile-address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House, street, area, city"
                    rows={2}
                    className="mt-1.5 w-full resize-none h-12 rounded-[10px] border border-line bg-white px-4 text-sm text-ink focus:border-cocoa focus:ring-2 focus:ring-tan/40 focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={saveProfile}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-[14px] bg-[var(--color-button-bg)] px-6 py-3 text-sm font-semibold text-[var(--color-button-text)] transition hover:bg-[var(--color-button-hover)]"
                >
                  Save Profile
                </button>
                <p className="text-xs text-muted">
                  {!storageAvailable
                    ? "Browser storage is unavailable, so this is kept only until you leave the page."
                    : user
                      ? profileSynced
                        ? "Saved to your account."
                        : "Saved on this device — account sync isn't connected yet."
                      : "Saved on this device only — sign in to sync it to your account."}
                </p>
              </div>

              <div className="mt-8 grid gap-4 border-t border-line pt-6 sm:grid-cols-2">
                <div className="rounded-[16px] border border-line bg-cream p-4">
                  <p className="text-xs font-semibold tracking-wide text-muted uppercase">Cart</p>
                  <p className="mt-1 text-lg font-bold text-chocolate">
                    {cartCount} item{cartCount === 1 ? "" : "s"} · {formatBDT(cartSubtotal)}
                  </p>
                </div>
                <div className="rounded-[16px] border border-line bg-cream p-4">
                  <p className="text-xs font-semibold tracking-wide text-muted uppercase">Wishlist</p>
                  <p className="mt-1 text-lg font-bold text-chocolate">
                    {savedItems.length} saved item{savedItems.length === 1 ? "" : "s"}
                  </p>
                </div>
              </div>
            </section>
            </>
          )}

          {tab === "wishlist" && (
            <section className="rounded-[20px] border border-line bg-cream-card p-6 shadow-[0_12px_32px_-20px_rgba(59,35,20,0.4)] sm:p-8">
              <h2 className="flex items-center gap-2 font-heading text-[30px] leading-none font-semibold italic text-chocolate">
                <Bookmark className="h-5 w-5" />
                My Wishlist
                <span className="text-base font-normal text-muted">({savedItems.length})</span>
              </h2>
              {savedItems.length === 0 ? (
                <div className="mt-6 rounded-[16px] border border-line bg-cream px-6 py-10 text-center">
                  <span aria-hidden="true" className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-cream-deep text-cocoa">
                    <Bookmark className="h-7 w-7" strokeWidth={1.6} />
                  </span>
                  <p className="mx-auto mt-4 max-w-sm text-sm text-muted">
                    Nothing saved yet. Tap the bookmark on a product page to save it here.
                  </p>
                  <Link
                    href="/shop"
                    className="mt-5 inline-flex min-h-[48px] items-center justify-center rounded-[14px] bg-[var(--color-button-bg)] px-6 py-3 text-sm font-semibold text-[var(--color-button-text)] transition hover:bg-[var(--color-button-hover)]"
                  >
                    Browse Products
                  </Link>
                </div>
              ) : (
                <ul className="mt-5 space-y-3">
                  {savedItems.map((p) => (
                    <li
                      key={p.id}
                      className="flex items-center gap-3 rounded-[16px] border border-line bg-cream p-3"
                    >
                      <Link href={`/product/${p.id}`} className="shrink-0">
                        <Image
                          src={p.images[0]}
                          alt={p.name}
                          width={56}
                          cdnWidth={112}
                          height={56}
                          className="h-14 w-14 rounded-[5px] object-cover"
                        />
                      </Link>
                      <span className="min-w-0 flex-1">
                        <Link
                          href={`/product/${p.id}`}
                          className="block truncate text-sm font-semibold text-ink hover:text-chocolate"
                        >
                          {p.name}
                        </Link>
                        <span className="mt-0.5 block text-sm font-semibold text-chocolate">
                          {formatBDT(p.price)}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => addToCart(p.id, 1, p.colors[0]?.name, p.sizes[0])}
                        style={{ borderRadius: "14px / 50%" }}
                        className="hidden shrink-0 bg-[var(--color-button-bg)] px-4 py-2 text-xs font-semibold text-[var(--color-button-text)] transition hover:bg-[var(--color-button-hover)] sm:block"
                      >
                        Add to Cart
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(p.id)}
                        aria-label={`Remove ${p.name} from wishlist`}
                        className="shrink-0 rounded-full p-2 text-muted transition hover:bg-white hover:text-[#A33327]"
                      >
                        <Bookmark className="h-4 w-4 fill-[#A33327] text-[#A33327]" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {tab === "cart" && (
            <section className="rounded-[20px] border border-line bg-cream-card p-6 shadow-[0_12px_32px_-20px_rgba(59,35,20,0.4)] sm:p-8">
              <h2 className="flex items-center gap-2 font-heading text-[30px] leading-none font-semibold italic text-chocolate">
                <ShoppingBag className="h-5 w-5" />
                My Cart
                <span className="text-base font-normal text-muted">({cartCount})</span>
              </h2>
              {cartLines.length === 0 ? (
                <div className="mt-6 rounded-[16px] border border-line bg-cream px-6 py-10 text-center">
                  <span aria-hidden="true" className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-cream-deep text-cocoa">
                    <ShoppingBag className="h-7 w-7" strokeWidth={1.6} />
                  </span>
                  <p className="mt-4 text-sm text-muted">Your cart is empty.</p>
                  <Link
                    href="/shop"
                    className="mt-5 inline-flex min-h-[48px] items-center justify-center rounded-[14px] bg-[var(--color-button-bg)] px-6 py-3 text-sm font-semibold text-[var(--color-button-text)] transition hover:bg-[var(--color-button-hover)]"
                  >
                    Browse Products
                  </Link>
                </div>
              ) : (
                <>
                  <ul className="mt-5 space-y-3">
                    {cartLines.map(({ item, product: p }) => (
                      <li
                        key={`${item.id}-${item.color}-${item.size}`}
                        className="flex items-center gap-3 rounded-[16px] border border-line bg-cream p-3"
                      >
                        <Link href={`/product/${p.id}`} className="shrink-0">
                          <Image
                            src={p.images[0]}
                            alt={p.name}
                            width={56}
                          cdnWidth={112}
                            height={56}
                            className="h-14 w-14 rounded-[5px] object-cover"
                          />
                        </Link>
                        <span className="min-w-0 flex-1">
                          <Link
                            href={`/product/${p.id}`}
                            className="block truncate text-sm font-semibold text-ink hover:text-chocolate"
                          >
                            {p.name}
                          </Link>
                          <span className="mt-0.5 block text-xs text-muted">
                            {[item.color, item.size].filter(Boolean).join(" · ")}
                          </span>
                          <span className="mt-0.5 block text-sm font-semibold text-chocolate">
                            {formatBDT(p.price * item.qty)}
                          </span>
                        </span>
                        <span className="flex shrink-0 items-center gap-1 rounded-full bg-white px-1.5 py-1 ring-1 ring-line">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() => setQty(item.id, item.qty - 1, item.color, item.size)}
                            className="rounded-full p-1.5 text-chocolate transition hover:bg-cream-deep"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-5 text-center text-sm font-semibold">{item.qty}</span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() => setQty(item.id, item.qty + 1, item.color, item.size)}
                            className="rounded-full p-1.5 text-chocolate transition hover:bg-cream-deep"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id, item.color, item.size)}
                          aria-label={`Remove ${p.name} from cart`}
                          className="shrink-0 rounded-full p-2 text-muted transition hover:bg-white hover:text-[#A33327]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
                    <p className="text-sm text-muted">
                      Subtotal:{" "}
                      <span className="text-base font-bold text-chocolate">
                        {formatBDT(cartSubtotal)}
                      </span>
                    </p>
                    <Link
                      href="/cart"
                      className="inline-flex min-h-[48px] items-center justify-center rounded-[14px] bg-[var(--color-button-bg)] px-6 py-3 text-sm font-semibold text-[var(--color-button-text)] transition hover:bg-[var(--color-button-hover)]"
                    >
                      Go to Cart →
                    </Link>
                  </div>
                </>
              )}
            </section>
          )}

          {tab === "orders" && (
            <>
              <AnimatePresence>
                {showThanks && orders[0] && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.92, y: -10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.92, y: -10 }}
                    transition={{ type: "spring", damping: 20, stiffness: 300 }}
                    className="mb-5 flex items-center gap-3 rounded-[5px] bg-chocolate px-5 py-4 text-white shadow-lg shadow-chocolate/20"
                    role="status"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15">
                      <CheckCircle2 className="h-5 w-5" />
                    </span>
                    <span>
                      <span className="block font-display text-lg leading-tight font-semibold">
                        Thank you, {orders[0].name.split(" ")[0]}!
                      </span>
                      <span className="mt-0.5 block text-xs text-white/80">
                        Your order has been placed.
                        {orders[0].serverOrderId ? " We will call you to confirm shortly." : ""}
                      </span>
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="mb-4">
                <h2 className="flex items-center gap-2 font-heading text-[30px] leading-none font-semibold italic text-chocolate">
                  <Package className="h-5 w-5" />
                  My Orders
                  <span className="text-base font-normal text-muted">({orders.length})</span>
                </h2>
                <p className="mt-1 text-sm text-muted">Your orders, newest first.</p>
              </div>

              {orders.length === 0 ? (
                <section className="rounded-[20px] border border-line bg-cream-card p-6 shadow-[0_12px_32px_-20px_rgba(59,35,20,0.4)] sm:p-8">
                  <div className="rounded-[16px] border border-line bg-cream px-6 py-10 text-center">
                    <span aria-hidden="true" className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-cream-deep text-cocoa">
                      <Package className="h-7 w-7" strokeWidth={1.6} />
                    </span>
                    <p className="mt-4 text-sm text-muted">No orders yet.</p>
                    <Link
                      href="/shop"
                      className="mt-5 inline-flex min-h-[48px] items-center justify-center rounded-[14px] bg-[var(--color-button-bg)] px-6 py-3 text-sm font-semibold text-[var(--color-button-text)] transition hover:bg-[var(--color-button-hover)]"
                    >
                      Browse Products
                    </Link>
                  </div>
                </section>
              ) : (
                <div className="space-y-4">
                  {orders.map((o) => (
                    <OrderCard key={o.orderNo} order={o} />
                  ))}
                </div>
              )}
            </>
          )}

          {tab === "settings" && (
            <section className="rounded-[20px] border border-line bg-cream-card p-6 shadow-[0_12px_32px_-20px_rgba(59,35,20,0.4)] sm:p-8">
              <h2 className="flex items-center gap-2 font-heading text-[30px] leading-none font-semibold italic text-chocolate">
                <Settings className="h-5 w-5" />
                Settings
              </h2>
              <p className="mt-1 text-sm text-muted">
                Preferences are saved on this device only.
              </p>
              <ul className="mt-6 space-y-3">
                {(
                  [
                    ["orderEmail", "Order updates by email", "Get order confirmation and delivery updates by email."],
                    ["orderSms", "Order updates by SMS", "Get order confirmation and delivery updates by SMS."],
                    ["newsletter", "Newsletter & offers", "Hear about new arrivals, offers and restocks first."],
                  ] as const
                ).map(([key, label, desc]) => (
                  <li
                    key={key}
                    className="flex items-center justify-between gap-4 rounded-[16px] border border-line bg-cream p-4"
                  >
                    <span>
                      <span className="block text-sm font-semibold text-ink">{label}</span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-muted">{desc}</span>
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={prefs[key]}
                      aria-label={label}
                      onClick={() => setPref(key)}
                      className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                        prefs[key] ? "bg-[var(--color-button-bg)]" : "bg-line"
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                          prefs[key] ? "left-[22px]" : "left-0.5"
                        }`}
                      />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
