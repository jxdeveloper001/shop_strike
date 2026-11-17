import Link from "next/link";
import Image from "next/image";
import { categories } from "@/data/products";

export default function CategoryGrid() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-10 pb-2 sm:px-6">
      <div className="mb-6 text-center">
        <h2 className="font-display text-2xl font-semibold text-chocolate sm:text-3xl">
          Shop by Category
        </h2>
        <p className="mt-1 text-sm text-muted">Handcrafted leather, made to last</p>
      </div>
      <div className="grid grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-6">
        {categories.map((c) => (
          <Link key={c.slug} href={`/category/${c.slug}`} className="group text-center">
            <span className="mx-auto block aspect-square w-full max-w-[150px] overflow-hidden rounded-full ring-1 ring-line transition duration-300 group-hover:ring-2 group-hover:ring-tan">
              <Image
                src={c.image}
                alt={c.name}
                width={300}
                height={300}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
              />
            </span>
            <span className="mt-3 block text-[13px] font-semibold tracking-wide text-chocolate uppercase transition group-hover:text-cocoa sm:text-sm">
              {c.name}
            </span>
            <span className="mt-0.5 block text-xs text-muted">{c.tagline}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
