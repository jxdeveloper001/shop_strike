import Link from "next/link";
import Image from "@/components/SmartImage";
import { getCatalog } from "@/lib/catalog-server";

// Men / Women / Kids (2026-12-25 round 2): full-bleed editorial panels —
// NO border radius, NO side gaps, touching both screen edges exactly as
// the owner ordered ("দুই সাইডে একবারে লাগায় দিবা"). Tall portrait
// panels with oversized italic Cormorant labels, catalogue numbers and
// a slow image drift on hover. Imagery is existing repo photography;
// Kids has no products yet, so it stays an honest "Coming Soon" panel
// landing on the empty listing — no dummy products.
const GENDER_TILES = [
  {
    label: "Men",
    sublabel: "Shop the collection",
    href: "/shop?gender=mens",
    image: "https://images.unsplash.com/photo-1520975954732-35dd22299614?q=80&w=1000&auto=format&fit=crop",
    imageClass: "object-center",
    badge: null as string | null,
  },
  {
    label: "Women",
    sublabel: "Shop the collection",
    href: "/shop?gender=womens",
    image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=1000&auto=format&fit=crop",
    imageClass: "object-[center_18%]",
    badge: null as string | null,
  },
  {
    label: "Kids",
    sublabel: "Coming soon",
    href: "/shop?gender=kids",
    image: "https://images.unsplash.com/photo-1476234251651-f353703a034d?q=80&w=1000&auto=format&fit=crop",
    imageClass: "object-center",
    badge: "Coming Soon",
  },
];

export default async function CategoryGrid() {
  const { categories } = await getCatalog();
  return (
    <>
      <section id="categories" className="fx-pattern-dots scroll-mt-16">
        <div className="mx-auto max-w-7xl px-4 pt-12 pb-14 sm:px-6 sm:pt-[110px] sm:pb-24">
        <div className="mb-7 text-center sm:mb-9">
          <p className="mb-2 text-[10px] font-bold tracking-[0.44em] text-gold uppercase">
            The Collections
          </p>
          <div className="flex items-center justify-center gap-3 sm:gap-4">
            <span aria-hidden="true" className="flex items-center gap-2">
              <span className="h-px w-8 bg-gradient-to-r from-transparent to-tan sm:w-14" />
              <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
            </span>
            <h2 className="font-heading text-[30px] leading-none font-semibold tracking-[0.02em] text-chocolate sm:text-[40px]">
              Shop by Category
            </h2>
            <span aria-hidden="true" className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
              <span className="h-px w-8 bg-gradient-to-l from-transparent to-tan sm:w-14" />
            </span>
          </div>
        </div>

        {/* Editorial portrait tiles — image-first, label set into the
            photograph like a magazine cover line, numbered like a
            catalogue. Replaces the old rounded-square icon row. */}
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6 sm:gap-4">
          {categories.map((c, i) => (
            <Link
              key={c.slug}
              href={`/category/${c.slug}`}
              // Staggered (আঁকাবাঁকা) pattern on mobile too, like PC
              // (owner 2026-12-26): odd tiles sit a step lower.
              className={`group relative block overflow-hidden bg-cream-deep ring-1 ring-line transition duration-700 hover:ring-tan/70 ${
                i % 2 === 1 ? "translate-y-3 sm:translate-y-6" : ""
              }`}
              style={{ borderRadius: "5px" }}
            >
              <span className="relative block aspect-[3/4] sm:aspect-[2/3]">
                <Image
                  src={c.image}
                  alt={c.name}
                  fill
                  sizes="(max-width: 639px) 33vw, 200px"
                  cdnWidth={480}
                  // Shoes/Belts use the wide hero shots — crop to the
                  // products on the right so the baked-in banner text
                  // on the left never enters the tile.
                  className={`object-cover transition duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.08] ${
                    c.slug === "shoes" || c.slug === "belts" ? "object-right" : ""
                  }`}
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(28,16,8,0.55)_0%,rgba(28,16,8,0.18)_55%,transparent_78%)] transition duration-700 group-hover:bg-[radial-gradient(ellipse_at_center,rgba(28,16,8,0.65)_0%,rgba(28,16,8,0.25)_55%,transparent_78%)]"
                />
                <span aria-hidden="true" className="fx-shine" />
                {/* Owner (2026-12-25): ONLY the category name, set in the
                    exact middle of the tile image — no description line
                    under it. Gold hairline + diamond under the name. */}
                <span className="absolute inset-0 flex flex-col items-center justify-center p-3 text-center">
                  <span className="font-heading block text-[19px] leading-[0.95] font-semibold text-cream italic [text-shadow:0_2px_14px_rgba(28,16,8,0.65)] sm:text-[26px]">
                    {c.name.charAt(0) + c.name.slice(1).toLowerCase()}
                  </span>
                  <span aria-hidden="true" className="mt-2.5 flex items-center gap-1.5">
                    <span className="h-px w-5 bg-tan transition-all duration-700 group-hover:w-8" />
                    <span className="h-1 w-1 rotate-45 bg-gold" />
                    <span className="h-px w-5 bg-tan transition-all duration-700 group-hover:w-8" />
                  </span>
                </span>
              </span>
            </Link>
          ))}
        </div>
        </div>
      </section>

      {/* Men / Women / Kids — full-bleed, edge to edge, radius 0 */}
      <div className="grid w-full grid-cols-3">
        {GENDER_TILES.map((tile, i) => (
          <Link
            key={tile.label}
            href={tile.href}
            aria-label={
              tile.badge ? `${tile.label} — ${tile.badge.toLowerCase()}` : `Shop ${tile.label}`
            }
            data-gender-panel={tile.label}
            style={{ borderRadius: "0px" }}
            className={`group relative block h-[180px] overflow-hidden sm:h-[320px] lg:h-[340px] ${
              i > 0 ? "border-l border-cream/25" : ""
            }`}
          >
            <Image
              src={tile.image}
              alt=""
              fill
              sizes="33vw"
              className={`object-cover transition duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.07] ${tile.imageClass}`}
            />
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#1c1008]/90 via-[#1c1008]/15 to-transparent transition duration-700 group-hover:via-[#1c1008]/30"
            />
            <span aria-hidden="true" className="fx-shine" />
            <span className="absolute top-4 left-4 text-[10px] font-bold tracking-[0.34em] text-cream/80 sm:top-7 sm:left-8 sm:text-[11px]">
              {String(i + 1).padStart(2, "0")} —
            </span>
            {tile.badge ? (
              <span className="absolute top-4 right-3 border border-cream/50 px-2 py-1 text-[8px] font-bold tracking-[0.24em] text-cream uppercase sm:top-7 sm:right-8 sm:px-3 sm:text-[10px]">
                {tile.badge}
              </span>
            ) : null}
            <span className="absolute inset-x-0 bottom-0 p-4 transition duration-700 group-hover:-translate-y-1.5 sm:p-8 lg:p-10">
              <span className="font-heading block text-[34px] leading-[0.9] font-semibold text-cream italic sm:text-[64px] lg:text-[76px]">
                {tile.label}
              </span>
              <span
                aria-hidden="true"
                className="mt-3 block h-px w-8 bg-tan transition-all duration-700 group-hover:w-20 sm:mt-4"
              />
              <span className="mt-2.5 flex items-center gap-2 text-[8px] font-bold tracking-[0.18em] whitespace-nowrap text-cream/85 uppercase sm:mt-3 sm:text-[11px] sm:tracking-[0.26em]">
                <span className="sm:hidden">{tile.badge ? tile.sublabel : "Shop now"}</span>
                <span className="hidden sm:inline">{tile.sublabel}</span>
                <span aria-hidden="true" className="transition duration-500 group-hover:translate-x-1.5">
                  →
                </span>
              </span>
            </span>
          </Link>
        ))}
      </div>
    </>
  );
}
