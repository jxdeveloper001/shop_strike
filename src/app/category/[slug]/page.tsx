import { notFound } from "next/navigation";
import Image from "next/image";
import ProductCard from "@/components/ProductCard";
import { getCategory, products, categories } from "@/data/products";

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();

  // FRESH COLLECTION is virtual: it lists every product flagged isNew.
  const items =
    slug === "fresh-collection"
      ? products.filter((p) => p.isNew)
      : products.filter((p) => p.category === slug);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="relative overflow-hidden rounded-3xl">
        <div className="relative h-[220px] sm:h-[280px]">
          <Image
            src={category.image}
            alt={category.name}
            fill
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-chocolate/80 via-chocolate/40 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-center px-6 sm:px-10">
            <h1 className="font-display text-3xl font-semibold text-white sm:text-4xl">
              {category.name}
            </h1>
            <p className="mt-1 text-sm text-white/85">
              {category.tagline} · {items.length} products
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {items.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
