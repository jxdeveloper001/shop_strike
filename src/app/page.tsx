import HeroSlider from "@/components/HeroSlider";
import CategoryGrid from "@/components/CategoryGrid";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import { getCatalog } from "@/lib/catalog-server";

/**
 * Home (2026-12-25 round 3 — owner's correction).
 * Featured / Best Sellers / New Arrivals are back to the regular
 * row-by-row uniform grid he asked for (no asymmetric monumental
 * piece, no ghost words, no stagger), keeping the round-2 card
 * design, colours and patterns. Best Sellers sits on the site's
 * white/cream background — the coffee band is removed. Marquee and
 * headings keep the round-2 style. Header/hero untouched.
 */
function SectionHeading({
  title,
  subtitle,
  eyebrow,
}: {
  title: string;
  subtitle?: string;
  eyebrow: string;
}) {
  return (
    <div className="mb-9 text-center sm:mb-12">
      <p className="mb-2.5 text-[10px] font-bold tracking-[0.44em] text-gold uppercase">
        {eyebrow}
      </p>
      <div className="flex items-center justify-center gap-3 sm:gap-4">
        <span aria-hidden="true" className="flex items-center gap-2">
          <span className="h-px w-8 bg-gradient-to-r from-transparent to-tan sm:w-14" />
          <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
        </span>
        <h2 className="font-heading text-[32px] leading-none font-semibold tracking-[0.02em] text-chocolate sm:text-[44px]">
          {title}
        </h2>
        <span aria-hidden="true" className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
          <span className="h-px w-8 bg-gradient-to-l from-transparent to-tan sm:w-14" />
        </span>
      </div>
      {subtitle ? (
        <p className="font-heading mt-3 text-[17px] text-muted italic">{subtitle}</p>
      ) : null}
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

      {/* Featured — regular row-by-row grid on white dot pattern */}
      <section className="fx-pattern-dots">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
        <Reveal>
          <SectionHeading title="Featured Products" eyebrow="N°01 — The Edit" />
        </Reveal>
        <div className="grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 md:grid-cols-3 lg:gap-y-12">
          {featured.map((p, i) => (
            <Reveal key={p.id} delay={Math.min(i, 4) * 0.07}>
              <ProductCard product={p} index={i} />
            </Reveal>
          ))}
        </div>
        </div>
      </section>

      {/* Best Sellers — regular grid on the site white/cream background */}
      <section className="fx-pattern-dots">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
          <Reveal>
            <SectionHeading
              title="Best Sellers"
              subtitle="The pieces our customers keep coming back for"
              eyebrow="N°02 — Most Loved"
            />
          </Reveal>
          <div className="grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-5">
            {bestSellers.map((p, i) => (
              <Reveal key={p.id} delay={Math.min(i, 4) * 0.07}>
                <ProductCard product={p} index={i} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* New Arrivals — regular grid on woven cream pattern */}
      <section className="fx-pattern-weave">
        <div className="mx-auto max-w-7xl px-4 py-16 pb-24 sm:px-6 sm:py-24 sm:pb-32">
        <Reveal>
          <SectionHeading
            title="New Arrivals"
            subtitle="Fresh from the workshop"
            eyebrow="N°03 — Just Landed"
          />
        </Reveal>
        <div className="grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-5">
          {newArrivals.map((p, i) => (
            <Reveal key={p.id} delay={Math.min(i, 4) * 0.07}>
              <ProductCard product={p} index={i} />
            </Reveal>
          ))}
        </div>
        </div>
      </section>
    </>
  );
}
