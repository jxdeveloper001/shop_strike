import HeroSlider from "@/components/HeroSlider";
import CategoryGrid from "@/components/CategoryGrid";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import { getCatalog } from "@/lib/catalog-server";

/**
 * Home (2026-12-25 round 2 — editorial redesign).
 * The owner said the old uniform white-card grids "looked AI-made".
 * This page is now composed like a fashion lookbook: a marquee strip,
 * an asymmetric Featured spread (one monumental piece + catalogue
 * pieces), Best Sellers on a full-bleed chocolate band, and New
 * Arrivals staggered off the baseline. Headings stay centered with
 * their ornaments (settled Dec 24) but sit over oversized outlined
 * ghost words. Header/hero untouched per his approval.
 */
function SectionHeading({
  title,
  subtitle,
  eyebrow,
  ghost,
  dark = false,
}: {
  title: string;
  subtitle?: string;
  eyebrow: string;
  ghost: string;
  dark?: boolean;
}) {
  return (
    <div className="relative mb-9 text-center sm:mb-12">
      <span
        aria-hidden="true"
        className={`font-heading pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[76px] leading-none font-semibold whitespace-nowrap italic sm:text-[130px] ${
          dark ? "fx-ghost-dark" : "fx-ghost"
        }`}
      >
        {ghost}
      </span>
      <div className="relative">
        <p
          className={`mb-2.5 text-[10px] font-bold tracking-[0.44em] uppercase ${
            dark ? "text-tan" : "text-gold"
          }`}
        >
          {eyebrow}
        </p>
        <div className="flex items-center justify-center gap-3 sm:gap-4">
          <span aria-hidden="true" className="flex items-center gap-2">
            <span
              className={`h-px w-8 sm:w-14 ${
                dark
                  ? "bg-gradient-to-r from-transparent to-tan"
                  : "bg-gradient-to-r from-transparent to-tan"
              }`}
            />
            <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
          </span>
          <h2
            className={`font-heading text-[32px] leading-none font-semibold tracking-[0.02em] sm:text-[44px] ${
              dark ? "text-cream" : "text-chocolate"
            }`}
          >
            {title}
          </h2>
          <span aria-hidden="true" className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
            <span className="h-px w-8 bg-gradient-to-l from-transparent to-tan sm:w-14" />
          </span>
        </div>
        {subtitle ? (
          <p className={`font-heading mt-3 text-[17px] italic ${dark ? "text-cream/70" : "text-muted"}`}>
            {subtitle}
          </p>
        ) : null}
      </div>
    </div>
  );
}

function Marquee() {
  const words = ["Shoes", "Wallets", "Watch", "Belts", "Bags", "Fresh Collection"];
  const row = [...words, ...words, ...words, ...words];
  return (
    <div aria-hidden="true" className="fx-pattern-coffee-band overflow-hidden py-4">
      <div className="fx-marquee-track items-center gap-8 pr-8">
        {[0, 1].map((half) => (
          <div key={half} className="flex items-center gap-8">
            {row.map((w, i) => (
              <span key={`${half}-${i}`} className="flex items-center gap-8">
                <span className="font-heading text-[20px] font-semibold whitespace-nowrap text-cream italic">
                  {w}
                </span>
                <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default async function HomePage() {
  const { products } = await getCatalog();
  const featured = products.filter((p) => p.badge === "Best Seller").slice(0, 6);
  const bestSellers = [...products].sort((a, b) => b.reviews - a.reviews).slice(0, 5);
  const newArrivals = products.filter((p) => p.isNew).slice(0, 5);

  return (
    <>
      <HeroSlider />
      <CategoryGrid />
      <Marquee />

      {/* Featured — asymmetric editorial spread on white dot pattern */}
      <section className="fx-pattern-dots">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
        <Reveal>
          <SectionHeading title="Featured Products" eyebrow="N°01 — The Edit" ghost="Featured" />
        </Reveal>
        <div className="grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 lg:grid-cols-3 lg:gap-y-12">
          {featured.map((p, i) => (
            <Reveal
              key={p.id}
              delay={Math.min(i, 4) * 0.07}
              className={i === 0 ? "col-span-2 lg:row-span-2" : undefined}
            >
              <ProductCard product={p} index={i} featured={i === 0} />
            </Reveal>
          ))}
        </div>
        </div>
      </section>

      {/* Best Sellers — full-bleed chocolate band */}
      <section className="fx-pattern-dark">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
          <Reveal>
            <SectionHeading
              title="Best Sellers"
              subtitle="The pieces our customers keep coming back for"
              eyebrow="N°02 — Most Loved"
              ghost="Best Sellers"
              dark
            />
          </Reveal>
          <div className="grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-5">
            {bestSellers.map((p, i) => (
              <Reveal key={p.id} delay={Math.min(i, 4) * 0.07}>
                <ProductCard product={p} index={i} tone="dark" />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* New Arrivals — staggered, on woven cream pattern */}
      <section className="fx-pattern-weave">
        <div className="mx-auto max-w-7xl px-4 py-16 pb-24 sm:px-6 sm:py-24 sm:pb-32">
        <Reveal>
          <SectionHeading
            title="New Arrivals"
            subtitle="Fresh from the workshop"
            eyebrow="N°03 — Just Landed"
            ghost="New In"
          />
        </Reveal>
        <div className="grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-5">
          {newArrivals.map((p, i) => (
            <Reveal
              key={p.id}
              delay={Math.min(i, 4) * 0.07}
              className={i % 2 === 1 ? "lg:translate-y-10" : undefined}
            >
              <ProductCard product={p} index={i} />
            </Reveal>
          ))}
        </div>
        </div>
      </section>
    </>
  );
}
