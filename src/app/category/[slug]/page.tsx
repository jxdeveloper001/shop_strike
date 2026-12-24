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
    <div className="mx-auto max-w-7xl px-4 pt-6 pb-[150px] sm:px-6 sm:pt-8">
      {/* Category banner header removed (2026-12-24). Minimal heading
          kept so the page still identifies the category. */}
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h1 className="font-display text-3xl font-semibold text-chocolate sm:text-4xl">
          {category.name}
        </h1>
        <p className="text-sm text-muted">{items.length} products</p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {items.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
