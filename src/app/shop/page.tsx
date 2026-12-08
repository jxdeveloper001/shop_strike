"use client";

import { Suspense, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { useCatalog, catalogSearch } from "@/context/CatalogContext";
import type { Product } from "@/data/products";
import { SearchX } from "lucide-react";

type SortKey = "featured" | "price-asc" | "price-desc" | "rating" | "new";

const SORTS: { key: SortKey; label: string }[] = [
  { key: "featured", label: "Featured" },
  { key: "price-asc", label: "Price: Low to High" },
  { key: "price-desc", label: "Price: High to Low" },
  { key: "rating", label: "Top Rated" },
  { key: "new", label: "Newest" },
];

function sortProducts(list: Product[], sort: SortKey) {
  const arr = [...list];
  switch (sort) {
    case "price-asc":
      return arr.sort((a, b) => a.price - b.price);
    case "price-desc":
      return arr.sort((a, b) => b.price - a.price);
    case "rating":
      return arr.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    case "new":
      return arr.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
    default:
      return arr;
  }
}

function ShopContent() {
  const params = useSearchParams();
  const router = useRouter();
  const q = params.get("q") ?? "";
  const cat = params.get("cat") ?? "all";
  const sale = params.get("sale") === "1";
  const gender = params.get("gender") ?? "";
  const sort = (params.get("sort") as SortKey) || "featured";
  const catalog = useCatalog();
  const { products, categories } = catalog;

  const filtered = useMemo(() => {
    let list = q ? catalogSearch(catalog, q) : products;
    if (cat !== "all") list = list.filter((p) => p.category === cat);
    if (sale) list = list.filter((p) => p.oldPrice !== undefined);
    if (gender === "mens")
      list = list.filter((p) => p.gender === "men" || p.gender === "unisex");
    if (gender === "womens")
      list = list.filter((p) => p.gender === "women" || p.gender === "unisex");
    return sortProducts(list, sort);
  }, [q, cat, sale, gender, sort, catalog, products]);

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (value === null || value === "all" || value === "featured") next.delete(key);
    else next.set(key, value);
    router.push(`/shop${next.toString() ? `?${next.toString()}` : ""}`, { scroll: false });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 pb-[150px] sm:px-6">
      <h1 className="font-display text-3xl font-semibold text-chocolate sm:text-4xl">
        {q
          ? `Results for “${q}”`
          : gender === "mens"
            ? "Mens"
            : gender === "womens"
              ? "Womens"
              : sale
                ? "Offer"
                : "All Products"}
      </h1>
      <p className="mt-1 text-sm text-muted">
        {filtered.length} {filtered.length === 1 ? "product" : "products"}
        {cat !== "all" &&
          ` in ${categories.find((c) => c.slug === cat)?.name ?? cat}`}
        {gender === "mens" && " for men"}
        {gender === "womens" && " for women"}
      </p>

      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setParam("cat", "all")}
            className={`rounded-full px-4 py-2 text-sm font-medium ring-1 transition ${
              cat === "all"
                ? "bg-[var(--color-button-bg)] text-[var(--color-button-text)] ring-[var(--color-button-bg)]"
                : "bg-white text-ink ring-line hover:ring-cocoa"
            }`}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => setParam("cat", c.slug)}
              className={`rounded-full px-4 py-2 text-sm font-medium ring-1 transition ${
                cat === c.slug
                  ? "bg-[var(--color-button-bg)] text-[var(--color-button-text)] ring-[var(--color-button-bg)]"
                  : "bg-white text-ink ring-line hover:ring-cocoa"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm text-muted">
          Sort by
          <select
            value={sort}
            onChange={(e) => setParam("sort", e.target.value)}
            className="rounded-full border border-line bg-white px-3 py-2 text-sm font-medium text-ink focus:border-cocoa focus:outline-none"
          >
            {SORTS.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-16 flex flex-col items-center text-center">
          <span className="rounded-full bg-cream-deep p-5 ring-1 ring-line">
            <SearchX className="h-8 w-8 text-chocolate" />
          </span>
          <h2 className="mt-4 font-display text-2xl font-semibold text-chocolate">
            No products found
          </h2>
          <p className="mt-1 max-w-sm text-sm text-muted">
            Try a different search term or browse a category — every piece is in stock and
            ready to ship.
          </p>
          <button
            type="button"
            onClick={() => router.push("/shop")}
            className="mt-5 rounded-full bg-[var(--color-button-bg)] px-6 py-3 text-sm font-semibold text-[var(--color-button-text)] transition hover:bg-[var(--color-button-hover)]"
          >
            Browse All Products
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense>
      <ShopContent />
    </Suspense>
  );
}
