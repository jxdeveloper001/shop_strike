import Link from "next/link";
import Image from "@/components/SmartImage";
import { getCatalog } from "@/lib/catalog-server";

// Men / Women / Kids tiles under Shop by Category (2026-12-24).
// Imagery is existing repo photography only — no new files. There is
// no kids product (or kids photography) in the catalog yet, so the
// Kids tile carries a "Coming Soon" badge over a neutral leather
// lifestyle shot and lands on an honest empty listing
// (/shop?gender=kids) instead of dummy products.
const GENDER_TILES = [
  {
    label: "Men",
    sublabel: "Shop now",
    href: "/shop?gender=mens",
    image: "/hero/banner-shoes.jpg",
    imageClass: "object-[76%_center]",
    badge: null as string | null,
  },
  {
    label: "Women",
    sublabel: "Shop now",
    href: "/shop?gender=womens",
    image: "/shoes/bow-detail-loafers.jpg",
    imageClass: "object-center",
    badge: null as string | null,
  },
  {
    label: "Kids",
    sublabel: "Coming soon",
    href: "/shop?gender=kids",
    image: "/hero/banner-wallets.jpg",
    imageClass: "object-[80%_center]",
    badge: "Coming Soon",
  },
];

export default async function CategoryGrid() {
  const { categories } = await getCatalog();
  return (
    <section id="categories" className="mx-auto max-w-7xl scroll-mt-16 px-4 pt-9 pb-0 sm:px-6 sm:pt-[150px]">
      <div className="mb-5 text-center sm:mb-6">
        <div className="flex items-center justify-center gap-3 sm:gap-4">
          <span aria-hidden="true" className="flex items-center gap-2">
            <span className="h-px w-8 bg-gradient-to-r from-transparent to-tan sm:w-14" />
            <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
          </span>
          <h2 className="font-heading text-[25px] leading-none font-semibold tracking-[0.02em] text-chocolate sm:text-[31px]">
            Shop by Category
          </h2>
          <span aria-hidden="true" className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
            <span className="h-px w-8 bg-gradient-to-l from-transparent to-tan sm:w-14" />
          </span>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-x-3 gap-y-4 sm:grid-cols-6 sm:gap-x-4 sm:gap-y-6">
        {categories.map((c) => (
          <Link key={c.slug} href={`/category/${c.slug}`} className="group text-center">
            <span className="relative mx-auto block aspect-square w-full max-w-[72px] overflow-hidden rounded-[18px] ring-1 sm:rounded-[30px] ring-line transition duration-500 group-hover:-translate-y-1 group-hover:shadow-[0_20px_36px_-20px_rgba(59,35,20,0.55)] group-hover:ring-2 group-hover:ring-tan sm:max-w-[150px]">
              <Image
                src={c.image}
                alt={c.name}
                width={300}
                height={300}
                sizes="(max-width: 639px) 72px, 150px"
                cdnWidth={300}
                className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-110"
              />
              <span aria-hidden="true" className="fx-shine" />
            </span>
            <span className="mt-2 block text-[11px] font-semibold tracking-wide text-chocolate uppercase transition group-hover:text-cocoa sm:mt-3 sm:text-sm">
              {c.name}
            </span>
          </Link>
        ))}
      </div>

      {/* Men / Women / Kids — square tiles, same corner radius as the
          category icons above (18px mobile / 30px from sm). */}
      <div className="mx-auto mt-10 grid max-w-[880px] grid-cols-3 gap-3 sm:mt-14 sm:gap-5">
        {GENDER_TILES.map((tile) => (
          <Link
            key={tile.label}
            href={tile.href}
            aria-label={
              tile.badge
                ? `${tile.label} — ${tile.badge.toLowerCase()}`
                : `Shop ${tile.label}`
            }
            className="group relative block aspect-square overflow-hidden rounded-[18px] shadow-[0_18px_36px_-20px_rgba(59,35,20,0.55)] ring-1 ring-line transition duration-500 hover:-translate-y-1.5 hover:shadow-[0_32px_54px_-24px_rgba(59,35,20,0.65)] hover:ring-2 hover:ring-tan sm:rounded-[30px]"
          >
            <Image
              src={tile.image}
              alt=""
              width={640}
              height={640}
              sizes="(max-width: 639px) 33vw, 280px"
              className={`absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105 ${tile.imageClass}`}
            />
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-chocolate/85 via-chocolate/15 to-transparent"
            />
            <span aria-hidden="true" className="fx-shine" />
            {tile.badge ? (
              <span className="absolute top-2.5 right-2.5 rounded-full bg-cream/95 px-2 py-0.5 text-[9px] font-bold tracking-[0.12em] text-chocolate uppercase shadow-sm sm:top-4 sm:right-4 sm:px-2.5 sm:py-1 sm:text-[10px]">
                {tile.badge}
              </span>
            ) : null}
            <span className="absolute inset-x-0 bottom-0 p-3 text-center sm:p-5">
              <span className="font-heading block text-[22px] leading-none font-semibold tracking-[0.04em] text-cream sm:text-[34px]">
                {tile.label}
              </span>
              <span
                aria-hidden="true"
                className="mx-auto mt-1.5 flex items-center justify-center gap-1.5 sm:mt-2"
              >
                <span className="h-px w-5 bg-tan/80 sm:w-8" />
                <span className="h-1 w-1 rotate-45 bg-gold" />
                <span className="h-px w-5 bg-tan/80 sm:w-8" />
              </span>
              <span className="mt-1.5 block text-[9px] font-semibold tracking-[0.14em] whitespace-nowrap text-cream/85 uppercase sm:mt-2 sm:text-[11px]">
                {tile.sublabel}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
