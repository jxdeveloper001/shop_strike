"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Bookmark,
  LogIn,
  LogOut,
  Minus,
  Package,
  Plus,
  Settings,
  ShoppingBag,
  Trash2,
  User,
} from "lucide-react";
import { formatBDT, getProduct } from "@/data/products";
import { useStore } from "@/context/StoreContext";
import { useAuth } from "@/context/AuthContext";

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
  const { wishlist, toggleWishlist, addToCart, cart, setQty, removeFromCart, cartSubtotal, cartCount, showToast, orders, storageAvailable } =
    useStore();
  const [tab, setTab] = useState<Tab>("profile");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  // null = unknown yet, true = saved to the Google account, false = device only.
  const [profileSynced, setProfileSynced] = useState<boolean | null>(null);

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
        fetch("/api/profile")
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => {
            if (!data?.profile) return;
            if (data.profile.phone) setPhone(data.profile.phone);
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
    .map((id) => getProduct(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const cartLines = cart
    .map((item) => ({ item, product: getProduct(item.id) }))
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
  const displayEmail = user ? user.email : "Not signed in";

  const tabButton = (t: (typeof TABS)[number], vertical: boolean) => (
    <button
      key={t.key}
      type="button"
      onClick={() => setTab(t.key)}
      aria-current={tab === t.key ? "page" : undefined}
      className={`flex items-center gap-2.5 rounded-full px-4 py-2.5 text-sm font-medium whitespace-nowrap transition ${
        vertical ? "w-full" : ""
      } ${
        tab === t.key
          ? "bg-chocolate text-white"
          : "bg-white text-ink ring-1 ring-line hover:bg-cream-deep"
      }`}
    >
      <t.icon className="h-4 w-4" />
      {t.label}
      {t.key === "wishlist" && savedItems.length > 0 && (
        <span
          className={`ml-auto rounded-full px-2 py-0.5 text-xs font-semibold ${
            tab === t.key ? "bg-white/20 text-white" : "bg-cream-deep text-cocoa"
          }`}
        >
          {savedItems.length}
        </span>
      )}
      {t.key === "cart" && cartCount > 0 && (
        <span
          className={`ml-auto rounded-full px-2 py-0.5 text-xs font-semibold ${
            tab === t.key ? "bg-white/20 text-white" : "bg-cream-deep text-cocoa"
          }`}
        >
          {cartCount}
        </span>
      )}
      {t.key === "orders" && orders.length > 0 && (
        <span
          className={`ml-auto rounded-full px-2 py-0.5 text-xs font-semibold ${
            tab === t.key ? "bg-white/20 text-white" : "bg-cream-deep text-cocoa"
          }`}
        >
          {orders.length}
        </span>
      )}
    </button>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 pb-[150px] sm:px-6">
      <h1 className="font-display text-3xl font-semibold text-chocolate sm:text-4xl">
        {user ? "My Account" : "Guest Account"}
      </h1>
      <p className="mt-1 text-sm text-muted">
        {user
          ? "Manage your profile, wishlist, cart and settings."
          : "You're shopping as a guest — your cart, wishlist and orders on this device, no account needed."}
      </p>

      {/* Mobile: pill tabs */}
      <div className="mt-6 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden">
        {TABS.map((t) => tabButton(t, false))}
      </div>

      <div className="mt-6 flex gap-6 lg:mt-8">
        {/* Desktop sidebar */}
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-36 rounded-3xl bg-white p-4 ring-1 ring-line">
            <div className="flex items-center gap-3 px-2 pt-2 pb-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-chocolate text-xl font-bold text-white">
                {displayName.charAt(0)}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-semibold text-ink">{displayName}</span>
                <span className="block truncate text-xs text-muted">{displayEmail}</span>
              </span>
            </div>
            <nav className="space-y-2" aria-label="Account">
              {TABS.map((t) => tabButton(t, true))}
            </nav>
            {user ? (
              <button
                type="button"
                onClick={logout}
                className="mt-4 flex w-full items-center gap-2.5 rounded-full px-4 py-2.5 text-sm font-medium text-[#A33327] transition hover:bg-cream-deep"
              >
                <LogOut className="h-4 w-4" />
                Log out
              </button>
            ) : (
              <button
                type="button"
                onClick={openLoginModal}
                className="mt-4 flex w-full items-center gap-2.5 rounded-full bg-chocolate px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cocoa"
              >
                <LogIn className="h-4 w-4" />
                Sign in with Google
              </button>
            )}
          </div>
        </aside>

        {/* Content */}
        <div className="min-w-0 flex-1">
          {tab === "profile" && (
            <section className="rounded-3xl bg-white p-6 ring-1 ring-line sm:p-8">
              <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-chocolate text-3xl font-bold text-white">
                  {displayName.charAt(0)}
                </span>
                <div>
                  <h2 className="font-display text-2xl font-semibold text-chocolate">{displayName}</h2>
                  <p className="mt-0.5 text-sm text-muted">{displayEmail}</p>
                  <span className="mt-2 inline-block rounded-full bg-cream-deep px-3 py-1 text-xs font-semibold text-cocoa ring-1 ring-line">
                    {user ? "Signed in with Google" : "Guest"}
                  </span>
                </div>
              </div>

              {!user && (
                <p className="mt-6 rounded-2xl bg-cream px-4 py-3 text-sm leading-relaxed text-muted ring-1 ring-line">
                  {supabaseConfigured
                    ? "Sign in with Google to sync your cart and wishlist across devices and save addresses to your account — your guest items move with you."
                    : "Google sign-in will be connected soon. Until then, everything works as a guest on this device."}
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
                    className="mt-1.5 w-full rounded-xl border border-line bg-cream px-4 py-2.5 text-sm text-muted focus:outline-none"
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
                    className="mt-1.5 w-full rounded-xl border border-line bg-cream px-4 py-2.5 text-sm text-muted focus:outline-none"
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
                    className="mt-1.5 w-full rounded-xl border border-line bg-white px-4 py-2.5 text-sm text-ink focus:border-cocoa focus:ring-2 focus:ring-tan/40 focus:outline-none"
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
                    className="mt-1.5 w-full resize-none rounded-xl border border-line bg-white px-4 py-2.5 text-sm text-ink focus:border-cocoa focus:ring-2 focus:ring-tan/40 focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={saveProfile}
                  className="rounded-full bg-chocolate px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-cocoa"
                >
                  Save Profile
                </button>
                <p className="text-xs text-muted">
                  {!storageAvailable
                    ? "Browser storage is unavailable, so this is kept only until you leave the page."
                    : user
                      ? profileSynced
                        ? "Saved to your Google account."
                        : "Saved on this device — account sync isn't connected yet."
                      : "Saved on this device only — sign in with Google to sync it to your account."}
                </p>
              </div>

              <div className="mt-8 grid gap-4 border-t border-line pt-6 sm:grid-cols-2">
                <div className="rounded-2xl bg-cream p-4 ring-1 ring-line">
                  <p className="text-xs font-semibold tracking-wide text-muted uppercase">Cart</p>
                  <p className="mt-1 text-lg font-bold text-chocolate">
                    {cartCount} item{cartCount === 1 ? "" : "s"} · {formatBDT(cartSubtotal)}
                  </p>
                </div>
                <div className="rounded-2xl bg-cream p-4 ring-1 ring-line">
                  <p className="text-xs font-semibold tracking-wide text-muted uppercase">Wishlist</p>
                  <p className="mt-1 text-lg font-bold text-chocolate">
                    {savedItems.length} saved item{savedItems.length === 1 ? "" : "s"}
                  </p>
                </div>
              </div>
            </section>
          )}

          {tab === "wishlist" && (
            <section className="rounded-3xl bg-white p-6 ring-1 ring-line sm:p-8">
              <h2 className="flex items-center gap-2 font-display text-2xl font-semibold text-chocolate">
                <Bookmark className="h-5 w-5" />
                My Wishlist
                <span className="text-base font-normal text-muted">({savedItems.length})</span>
              </h2>
              {savedItems.length === 0 ? (
                <div className="mt-6 rounded-2xl bg-cream p-8 text-center">
                  <p className="text-sm text-muted">
                    Nothing saved yet. Tap the heart on a product page to save it here.
                  </p>
                  <Link
                    href="/shop"
                    className="mt-4 inline-block rounded-full bg-chocolate px-6 py-3 text-sm font-semibold text-white transition hover:bg-cocoa"
                  >
                    Browse Products
                  </Link>
                </div>
              ) : (
                <ul className="mt-5 space-y-3">
                  {savedItems.map((p) => (
                    <li
                      key={p.id}
                      className="flex items-center gap-3 rounded-2xl bg-cream p-3 ring-1 ring-line"
                    >
                      <Link href={`/product/${p.id}`} className="shrink-0">
                        <Image
                          src={p.images[0]}
                          alt={p.name}
                          width={56}
                          height={56}
                          className="h-14 w-14 rounded-xl object-cover"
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
                        className="hidden shrink-0 rounded-full bg-chocolate px-4 py-2 text-xs font-semibold text-white transition hover:bg-cocoa sm:block"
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
            <section className="rounded-3xl bg-white p-6 ring-1 ring-line sm:p-8">
              <h2 className="flex items-center gap-2 font-display text-2xl font-semibold text-chocolate">
                <ShoppingBag className="h-5 w-5" />
                My Cart
                <span className="text-base font-normal text-muted">({cartCount})</span>
              </h2>
              {cartLines.length === 0 ? (
                <div className="mt-6 rounded-2xl bg-cream p-8 text-center">
                  <p className="text-sm text-muted">Your cart is empty.</p>
                  <Link
                    href="/shop"
                    className="mt-4 inline-block rounded-full bg-chocolate px-6 py-3 text-sm font-semibold text-white transition hover:bg-cocoa"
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
                        className="flex items-center gap-3 rounded-2xl bg-cream p-3 ring-1 ring-line"
                      >
                        <Link href={`/product/${p.id}`} className="shrink-0">
                          <Image
                            src={p.images[0]}
                            alt={p.name}
                            width={56}
                            height={56}
                            className="h-14 w-14 rounded-xl object-cover"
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
                      className="rounded-full bg-chocolate px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-cocoa"
                    >
                      Go to Cart →
                    </Link>
                  </div>
                </>
              )}
            </section>
          )}

          {tab === "orders" && (
            <section className="rounded-3xl bg-white p-6 ring-1 ring-line sm:p-8">
              <h2 className="flex items-center gap-2 font-display text-2xl font-semibold text-chocolate">
                <Package className="h-5 w-5" />
                My Orders
                <span className="text-base font-normal text-muted">({orders.length})</span>
              </h2>
              <p className="mt-1 text-sm text-muted">
                Orders placed from this browser. Signed-in orders are also stored on your
                account once the order system is connected.
              </p>
              {orders.length === 0 ? (
                <div className="mt-6 rounded-2xl bg-cream p-8 text-center">
                  <p className="text-sm text-muted">No orders yet.</p>
                  <Link
                    href="/shop"
                    className="mt-4 inline-block rounded-full bg-chocolate px-6 py-3 text-sm font-semibold text-white transition hover:bg-cocoa"
                  >
                    Browse Products
                  </Link>
                </div>
              ) : (
                <ul className="mt-5 space-y-3">
                  {orders.map((o) => (
                    <li key={o.orderNo} className="rounded-2xl bg-cream p-4 ring-1 ring-line">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-bold text-chocolate">{o.orderNo}</span>
                        <span className="text-xs text-muted">
                          {new Date(o.date).toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                      <ul className="mt-2 space-y-0.5 text-sm text-ink">
                        {o.items.map((it, idx) => (
                          <li key={`${it.id}-${idx}`}>
                            {it.name} × {it.qty} — {formatBDT(it.price * it.qty)}
                          </li>
                        ))}
                      </ul>
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2">
                        <span className="text-sm font-bold text-chocolate">
                          Total {formatBDT(o.total)}
                        </span>
                        <span className="flex gap-2">
                          {o.phoneVerified && (
                            <span className="rounded-full bg-[#E8F5E9] px-2.5 py-1 text-xs font-semibold text-[#2E7D32]">
                              Phone verified
                            </span>
                          )}
                          <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-muted ring-1 ring-line">
                            {o.serverOrderId ? "Confirmed by the shop" : "Saved on this device"}
                          </span>
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {tab === "settings" && (
            <section className="rounded-3xl bg-white p-6 ring-1 ring-line sm:p-8">
              <h2 className="flex items-center gap-2 font-display text-2xl font-semibold text-chocolate">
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
                    className="flex items-center justify-between gap-4 rounded-2xl bg-cream p-4 ring-1 ring-line"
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
                        prefs[key] ? "bg-chocolate" : "bg-line"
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
