import { notFound } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { getCatalog } from "@/lib/catalog-server";

export async function generateStaticParams() {
  const { categories } = await getCatalog();
  return categories.map((c) => ({ slug: c.slug }));
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { products, categories } = await getCatalog();
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  // FRESH COLLECTION is virtual: it lists every product flagged isNew.
  const items =
    slug === "fresh-collection"
      ? products.filter((p) => p.isNew)
      : products.filter((p) => p.category === slug);

  return (
    <div className="pb-[150px]">
      <div className="fx-pattern-dark">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
      {/* Category banner header removed (2026-12-24). Minimal heading
          kept so the page still identifies the category. */}
      <p className="text-[10px] font-bold tracking-[0.44em] text-tan uppercase">
        Shop Strike — Collection
      </p>
      <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h1 className="font-heading text-[44px] leading-[0.95] font-semibold text-cream italic sm:text-[64px]">
          {category.name.charAt(0) + category.name.slice(1).toLowerCase()}
        </h1>
        <p className="text-[11px] font-bold tracking-[0.28em] text-cream/70 uppercase">
          {items.length} pieces — {category.tagline}
        </p>
      </div>
        </div>
      </div>

      <div className="mx-auto mt-10 grid max-w-7xl px-4 sm:px-6 grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-5">
        {items.map((p, i) => (
          <ProductCard key={p.id} product={p} index={i} />
        ))}
      </div>
    </div>
  );
}
