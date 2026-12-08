import Link from "next/link";
import HeroSlider from "@/components/HeroSlider";
import CategoryGrid from "@/components/CategoryGrid";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import { getCatalog } from "@/lib/catalog-server";

function SectionHeading({
  title,
  subtitle,
  href,
}: {
  title: string;
  subtitle: string;
  href: string;
}) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <h2 className="font-display text-2xl font-semibold text-chocolate sm:text-3xl">
          {title}
        </h2>
        <p className="mt-1 text-sm text-muted">{subtitle}</p>
      </div>
      <Link
        href={href}
        className="shrink-0 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-chocolate transition hover:border-cocoa hover:bg-cream-deep"
      >
        View All →
      </Link>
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

      <section className="mx-auto max-w-7xl px-4 pt-[150px] sm:px-6">
        <Reveal>
          <SectionHeading
            title="Featured Products"
            subtitle="Customer favourites, always a good choice"
            href="/shop"
          />
        </Reveal>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-[150px] sm:px-6">
        <Reveal>
          <SectionHeading
            title="Best Sellers"
            subtitle="The pieces our customers keep coming back for"
            href="/shop?sort=rating"
          />
        </Reveal>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {bestSellers.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-[150px] pb-[150px] sm:px-6">
        <Reveal>
          <SectionHeading
            title="New Arrivals"
            subtitle="Fresh from the workshop"
            href="/shop?sort=new"
          />
        </Reveal>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {newArrivals.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </>
  );
}
