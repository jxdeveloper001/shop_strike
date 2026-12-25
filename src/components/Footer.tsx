"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCatalog } from "@/context/CatalogContext";

// Demo social icons — inline SVGs (lucide-style strokes) so they
// always render. The old @iconify `solar:facebook-bold` /
// `solar:instagram-bold` names do not exist, so those buttons were
// empty circles. These are placeholders only ("coming soon"), not
// links — the shop's real pages are not connected yet.
function FacebookGlyph() {
  return (
    <svg
      viewBox="0 0 24 24"
      width={18}
      height={18}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function InstagramGlyph() {
  return (
    <svg
      viewBox="0 0 24 24"
      width={18}
      height={18}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

const SOCIALS = [
  { label: "Facebook", Glyph: FacebookGlyph },
  { label: "Instagram", Glyph: InstagramGlyph },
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
  // Footer content comes from Customize > Footer (admin). The default
  // settings equal the live values, so nothing changes visually until
  // the admin edits them.
  const pathname = usePathname();
  const { settings } = useCatalog();
  const footer = settings.footer;
  const socials = SOCIALS.filter((s) =>
    s.label === "Facebook" ? footer.socials.facebook : footer.socials.instagram,
  );
  // The admin panel has its own shell — no storefront footer there.
  // (Placed after every hook, so hook order never changes.)
  if (pathname?.startsWith("/admin")) return null;
  // Owner (2026-12-25): extra 80px gap above the footer (mt-20), on
  // top of each page's own bottom padding; footer itself more
  // compact vertically, ghost wordmark kept visible.
  return (
    <footer className="fx-pattern-dark mt-20 overflow-hidden border-t-2 border-gold/60 text-cream">
      <div aria-hidden="true" className="pointer-events-none px-4 pt-5 text-center select-none">
        <span className="font-heading fx-ghost-dark block text-[11vw] leading-[0.85] font-semibold tracking-[0.04em] whitespace-nowrap italic lg:text-[124px]">
          Shop Strike
        </span>
      </div>
      <div className="mx-auto grid max-w-7xl gap-5 px-4 py-9 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
        {footer.sections.brand && (
        <div>
          <p className="font-heading text-[26px] leading-none font-semibold italic">Shop Strike</p>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-cream/70">
            {footer.tagline}
          </p>
          <div className="mt-3 flex gap-2">
            {socials.map(({ label, Glyph }) => (
              <span
                key={label}
                title={`${label} — coming soon`}
                aria-label={`${label} (coming soon)`}
                className="cursor-default rounded-full bg-white/10 p-2.5 text-cream transition duration-300 hover:-translate-y-1 hover:bg-tan hover:text-chocolate"
              >
                <Glyph />
              </span>
            ))}
          </div>
        </div>
        )}

        {footer.sections.quickLinks && (
        <nav aria-label="Quick links">
          <h3 className="text-sm font-semibold tracking-wider text-tan uppercase">Quick Links</h3>
          <ul className="mt-3 space-y-2">
            {footer.quickLinks.map((l) => (
              <li key={l.label}>
                <Link href={l.href} className="fx-link text-sm text-cream/75 transition hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        )}

        {footer.sections.contact && (
        <div>
          <h3 className="text-sm font-semibold tracking-wider text-tan uppercase">Contact</h3>
          <ul className="mt-3 space-y-2 text-sm text-cream/75">
            <li>{footer.contactEmail}</li>
            <li>{footer.contactLocation}</li>
          </ul>
        </div>
        )}
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-cream/60 sm:flex-row sm:px-6">
          <p>
            © <FooterYear /> Shop Strike. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
