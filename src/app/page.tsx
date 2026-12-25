import HeroSlider from "@/components/HeroSlider";
import CategoryGrid from "@/components/CategoryGrid";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import { getCatalog } from "@/lib/catalog-server";

function SectionHeading({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-6 text-center">
      <div className="flex items-center justify-center gap-3 sm:gap-4">
        <span aria-hidden="true" className="flex items-center gap-2">
          <span className="h-px w-8 bg-gradient-to-r from-transparent to-tan sm:w-14" />
          <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
        </span>
        <h2 className="font-heading text-[25px] leading-none font-semibold tracking-[0.02em] text-chocolate sm:text-[31px]">
          {title}
        </h2>
        <span aria-hidden="true" className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
          <span className="h-px w-8 bg-gradient-to-l from-transparent to-tan sm:w-14" />
        </span>
      </div>
      {subtitle ? <p className="mt-2 text-sm text-muted">{subtitle}</p> : null}
    </div>
  );
}

export default async function HomePage() {
  const { products } = await getCatalog();
  const featured = products.filter((p) => p.badge === "Best Seller").slice(0, 10);
  const bestSellers = [...products].sort((a, b) => b.reviews - a.reviews).slice(0, 5);
  const newArrivals = products.filter((p) => p.isNew).slice(0, 5);

  return (
    <>
      <HeroSlider />
      <CategoryGrid />

      <section className="mx-auto max-w-7xl px-4 pt-[72px] sm:px-6 sm:pt-[110px]">
        <Reveal>
          <SectionHeading
            title="Featured Products"
          />
        </Reveal>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {featured.map((p, i) => (
            <Reveal key={p.id} delay={Math.min(i, 4) * 0.07}>
              <ProductCard product={p} />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-[96px] sm:px-6 sm:pt-[110px]">
        <Reveal>
          <SectionHeading
            title="Best Sellers"
            subtitle="The pieces our customers keep coming back for"
          />
        </Reveal>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {bestSellers.map((p, i) => (
            <Reveal key={p.id} delay={Math.min(i, 4) * 0.07}>
              <ProductCard product={p} />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-[96px] pb-[110px] sm:px-6 sm:pt-[110px]">
        <Reveal>
          <SectionHeading
            title="New Arrivals"
            subtitle="Fresh from the workshop"
          />
        </Reveal>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {newArrivals.map((p, i) => (
            <Reveal key={p.id} delay={Math.min(i, 4) * 0.07}>
              <ProductCard product={p} />
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
