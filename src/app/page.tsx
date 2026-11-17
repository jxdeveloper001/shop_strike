import Link from "next/link";
import Image from "next/image";
import HeroSlider from "@/components/HeroSlider";
import CategoryGrid from "@/components/CategoryGrid";
import PromoCards from "@/components/PromoCards";
import ProductCard from "@/components/ProductCard";
import TrustStrip from "@/components/TrustStrip";
import Reveal from "@/components/Reveal";
import { products } from "@/data/products";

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

export default function HomePage() {
  const featured = products.filter((p) => p.badge === "Best Seller").slice(0, 8);
  const bestSellers = [...products].sort((a, b) => b.reviews - a.reviews).slice(0, 4);
  const newArrivals = products.filter((p) => p.badge === "New").slice(0, 4);

  return (
    <>
      <HeroSlider />
      <CategoryGrid />
      <PromoCards />

      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
        <Reveal>
          <SectionHeading
            title="Featured Products"
            subtitle="Customer favourites, always a good choice"
            href="/shop"
          />
        </Reveal>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
        <Reveal>
          <SectionHeading
            title="Best Sellers"
            subtitle="The pieces our customers keep coming back for"
            href="/shop?sort=rating"
          />
        </Reveal>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {bestSellers.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
        <Reveal>
          <SectionHeading
            title="New Arrivals"
            subtitle="Fresh from the workshop"
            href="/shop?sort=new"
          />
        </Reveal>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {newArrivals.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <TrustStrip />

      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-chocolate">
          <div className="relative h-[300px] sm:h-[360px]">
            <Image
              src="https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=1800&auto=format&fit=crop"
              alt="Heritage Leather Backpack"
              fill
              sizes="100vw"
              className="object-cover opacity-70"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-chocolate/85 via-chocolate/40 to-transparent" />
            <div className="absolute inset-0 flex flex-col items-start justify-center px-6 sm:px-12">
              <p className="text-xs font-semibold tracking-[0.2em] text-tan uppercase">
                New season, new possibilities
              </p>
              <h2 className="mt-2 max-w-md font-display text-3xl leading-tight font-semibold text-white sm:text-4xl">
                Crafted to Last
              </h2>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/85 sm:text-base">
                Full-grain leather, brass hardware and hands that know the craft.
                Elevated essentials for a more stylish you.
              </p>
              <Link
                href="/shop"
                className="mt-5 rounded-full bg-white px-6 py-3 text-sm font-semibold text-chocolate transition hover:bg-tan"
              >
                Shop the Collection →
              </Link>
            </div>
          </div>
        </div>
        <p className="mx-auto mt-8 max-w-2xl text-center text-sm leading-relaxed text-muted">
          Shop Strike began with a simple belief — a leather good should be bought once and
          carried for a decade. Every piece is cut, stitched and finished by hand in Dhaka,
          from leather that only gets more beautiful with time.
        </p>
      </section>
    </>
  );
}
