import Link from "next/link";
import Image from "next/image";
import { getCatalog } from "@/lib/catalog-server";

export default async function CategoryGrid() {
  const { categories } = await getCatalog();
  return (
    <section className="mx-auto max-w-7xl px-4 pt-[150px] pb-0 sm:px-6">
      <div className="mb-5 text-center sm:mb-6">
        <h2 className="font-display text-2xl font-semibold text-chocolate sm:text-3xl">
          Shop by Category
        </h2>
        <p className="mt-1 text-sm text-muted">Handcrafted leather, made to last</p>
      </div>
      <div className="grid grid-cols-3 gap-x-3 gap-y-4 sm:grid-cols-6 sm:gap-x-4 sm:gap-y-6">
        {categories.map((c) => (
          <Link key={c.slug} href={`/category/${c.slug}`} className="group text-center">
            <span className="mx-auto block aspect-square w-full max-w-[72px] overflow-hidden rounded-full ring-1 ring-line transition duration-300 group-hover:ring-2 group-hover:ring-tan sm:max-w-[150px]">
              <Image
                src={c.image}
                alt={c.name}
                width={300}
                height={300}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
              />
            </span>
            <span className="mt-2 block text-[11px] font-semibold tracking-wide text-chocolate uppercase transition group-hover:text-cocoa sm:mt-3 sm:text-sm">
              {c.name}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
