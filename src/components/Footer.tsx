"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "@iconify/react";
import { categories } from "@/data/products";

const QUICK_LINKS = [
  { label: "Shop All", href: "/shop" },
  { label: "Wishlist", href: "/wishlist" },
  { label: "My Account", href: "/account" },
];

const SOCIALS = [
  { label: "Facebook", icon: "solar:facebook-bold" },
  { label: "Instagram", icon: "solar:instagram-bold" },
  { label: "YouTube", icon: "solar:youtube-bold" },
  { label: "WhatsApp", icon: "solar:chat-round-bold" },
];

function FooterYear() {
  const [year, setYear] = useState<number | null>(null);
  useEffect(() => {
    // Client-only: `new Date()` during prerender is rejected with cacheComponents.
    const t = setTimeout(() => setYear(new Date().getFullYear()), 0);
    return () => clearTimeout(t);
  }, []);
  return <>{year ?? "2026"}</>;
}

export default function Footer() {
  return (
    <footer className="bg-chocolate text-cream">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div>
          <p className="font-display text-2xl font-bold tracking-wide">SHOP STRIKE</p>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-cream/70">
            Premium leather goods, handcrafted in Bangladesh.
          </p>
          <div className="mt-3 flex gap-2">
            {SOCIALS.map((s) => (
              <span
                key={s.label}
                title={`${s.label} — coming soon`}
                aria-label={`${s.label} (coming soon)`}
                className="cursor-default rounded-full bg-white/10 p-2.5 text-cream transition hover:bg-tan hover:text-chocolate"
              >
                <Icon icon={s.icon} width={18} height={18} />
              </span>
            ))}
          </div>
        </div>

        <nav aria-label="Quick links">
          <h3 className="text-sm font-semibold tracking-wider text-tan uppercase">Quick Links</h3>
          <ul className="mt-3 space-y-2">
            {QUICK_LINKS.map((l) => (
              <li key={l.label}>
                <Link href={l.href} className="text-sm text-cream/75 transition hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Categories">
          <h3 className="text-sm font-semibold tracking-wider text-tan uppercase">Categories</h3>
          <ul className="mt-3 space-y-2">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/category/${c.slug}`}
                  className="text-sm text-cream/75 transition hover:text-white"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h3 className="text-sm font-semibold tracking-wider text-tan uppercase">Contact</h3>
          <ul className="mt-3 space-y-2 text-sm text-cream/75">
            <li>hello@shopstrike.com.bd</li>
            <li>Dhaka, Bangladesh</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-cream/60 sm:flex-row sm:px-6">
          <p>
            © <FooterYear /> Shop Strike. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
