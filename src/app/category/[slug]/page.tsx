import { notFound } from "next/navigation";
import Image from "next/image";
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
    <div className="mx-auto max-w-7xl px-4 pt-10 pb-[150px] sm:px-6">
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
              {items.length} products
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {items.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
