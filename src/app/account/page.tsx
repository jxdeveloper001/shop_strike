import Link from "next/link";
import { Heart, MapPin, Package, User } from "lucide-react";

const SECTIONS = [
  {
    icon: Package,
    title: "My Orders",
    text: "Sign in to see your orders and delivery status.",
  },
  {
    icon: Heart,
    title: "Wishlist",
    text: "Your saved pieces live here once you sign in.",
    href: "/wishlist",
    cta: "View wishlist",
  },
  {
    icon: MapPin,
    title: "Addresses",
    text: "Save delivery addresses for faster checkout.",
  },
];

export default function AccountPage() {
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
          Sign in with Google to sync your wishlist, track orders and save addresses.
          Google sign-in will be connected in the next phase.
        </p>
        <Link
          href="/login"
          className="mt-5 rounded-full bg-chocolate px-6 py-3 text-sm font-semibold text-white transition hover:bg-cocoa"
        >
          Sign In
        </Link>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {SECTIONS.map((s) => (
          <div key={s.title} className="rounded-2xl bg-white p-5 ring-1 ring-line">
            <s.icon className="h-5 w-5 text-chocolate" />
            <h2 className="mt-3 font-semibold text-ink">{s.title}</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted">{s.text}</p>
            {s.href && (
              <Link
                href={s.href}
                className="mt-3 inline-block text-sm font-semibold text-cocoa hover:underline"
              >
                {s.cta} →
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
