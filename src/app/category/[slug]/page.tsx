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
      {/* Owner (2026-12-25): no big coffee band — just the category
          name, small and centered, no description lines. */}
      <div data-page-header>
        <div className="mx-auto max-w-7xl px-4 pt-9 pb-2 text-center sm:px-6 sm:pt-12">
          <h1 className="font-heading text-[30px] leading-none font-semibold tracking-[0.02em] text-chocolate italic sm:text-[38px]">
            {category.name.charAt(0) + category.name.slice(1).toLowerCase()}
          </h1>
          <span aria-hidden="true" className="mt-3 flex items-center justify-center gap-2">
            <span className="h-px w-10 bg-gradient-to-r from-transparent to-tan" />
            <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
            <span className="h-px w-10 bg-gradient-to-l from-transparent to-tan" />
          </span>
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
