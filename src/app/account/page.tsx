"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart, LogOut, MapPin, Package, User } from "lucide-react";
import { formatBDT, getProduct } from "@/data/products";
import { useStore } from "@/context/StoreContext";
import { useAuth } from "@/context/AuthContext";

export default function AccountPage() {
  const { user, logout, openLoginModal } = useAuth();
  const { wishlist, toggleWishlist, addToCart } = useStore();

  const savedItems = wishlist
    .map((id) => getProduct(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <div className="flex flex-col items-center rounded-3xl bg-white p-8 text-center ring-1 ring-line">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-cream-deep ring-1 ring-line">
            <User className="h-9 w-9 text-chocolate" />
          </span>
          <h1 className="mt-4 font-display text-3xl font-semibold text-chocolate">
            You&apos;re browsing as a guest
          </h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
            Sign in to sync your wishlist, track orders and save addresses.
            Google sign-in will be connected in the next phase.
          </p>
          <button
            type="button"
            onClick={openLoginModal}
            className="mt-5 rounded-full bg-chocolate px-6 py-3 text-sm font-semibold text-white transition hover:bg-cocoa"
          >
            Sign In
          </button>
          <Link
            href="/login"
            className="mt-3 text-sm font-semibold text-cocoa hover:underline"
          >
            Go to the sign-in page →
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl bg-white p-5 ring-1 ring-line">
            <Package className="h-5 w-5 text-chocolate" />
            <h2 className="mt-3 font-semibold text-ink">My Orders</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              Sign in to see your orders and delivery status.
            </p>
          </div>
          <div className="rounded-2xl bg-white p-5 ring-1 ring-line">
            <MapPin className="h-5 w-5 text-chocolate" />
            <h2 className="mt-3 font-semibold text-ink">Addresses</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              Save delivery addresses for faster checkout.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <div className="flex flex-col items-center rounded-3xl bg-white p-8 text-center ring-1 ring-line sm:flex-row sm:text-left">
        <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-chocolate text-3xl font-bold text-white">
          {user.name.charAt(0)}
        </span>
        <div className="mt-4 sm:mt-0 sm:ml-6">
          <h1 className="font-display text-3xl font-semibold text-chocolate">
            {user.name}
          </h1>
          <p className="mt-1 text-sm text-muted">{user.email}</p>
          <span className="mt-2 inline-block rounded-full bg-cream-deep px-3 py-1 text-xs font-semibold text-cocoa ring-1 ring-line">
            Demo account — no real sign-in yet
          </span>
        </div>
        <button
          type="button"
          onClick={logout}
          className="mt-5 flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm font-semibold text-chocolate transition hover:bg-cream-deep sm:mt-0 sm:ml-auto"
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>
      </div>

      <section className="mt-8">
        <h2 className="flex items-center gap-2 font-display text-2xl font-semibold text-chocolate">
          <Heart className="h-5 w-5" />
          My Wishlist
          <span className="text-base font-normal text-muted">
            ({savedItems.length})
          </span>
        </h2>
        {savedItems.length === 0 ? (
          <div className="mt-4 rounded-2xl bg-white p-8 text-center ring-1 ring-line">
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
          <ul className="mt-4 space-y-3">
            {savedItems.map((p) => (
              <li
                key={p.id}
                className="flex items-center gap-4 rounded-2xl bg-white p-3 ring-1 ring-line"
              >
                <Link href={`/product/${p.id}`} className="shrink-0">
                  <Image
                    src={p.images[0]}
                    alt={p.name}
                    width={72}
                    height={72}
                    className="h-18 w-18 rounded-xl object-cover"
                  />
                </Link>
                <span className="min-w-0 flex-1">
                  <Link
                    href={`/product/${p.id}`}
                    className="block truncate font-semibold text-ink hover:text-chocolate"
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
                  className="shrink-0 rounded-full bg-chocolate px-4 py-2 text-xs font-semibold text-white transition hover:bg-cocoa"
                >
                  Add to Cart
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(p.id)}
                  aria-label={`Remove ${p.name} from wishlist`}
                  className="shrink-0 rounded-full p-2 text-muted transition hover:bg-cream-deep hover:text-[#A33327]"
                >
                  <Heart className="h-4 w-4 fill-[#A33327] text-[#A33327]" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
