"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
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

export type ShopParams = {
  q: string;
  cat: string;
  sale: boolean;
  gender: string;
  sort: SortKey;
};

function paramsToString(p: ShopParams): string {
  const sp = new URLSearchParams();
  if (p.q) sp.set("q", p.q);
  if (p.cat && p.cat !== "all") sp.set("cat", p.cat);
  if (p.sale) sp.set("sale", "1");
  if (p.gender) sp.set("gender", p.gender);
  if (p.sort && p.sort !== "featured") sp.set("sort", p.sort);
  return sp.toString();
}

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

/**
 * Shop grid + filters. The server component (page.tsx) reads the URL
 * searchParams and passes them in as `initial`, so the grid is in the
 * first HTML paint (2026-12-24 perf round — previously this was a
 * client-only page behind an empty Suspense boundary: header+footer
 * painted, then the 41-product grid shoved the footer down, CLS
 * 0.31–0.35). Filter clicks still update instantly from local state
 * and mirror to the URL; back/forward navigation arrives as a new
 * `initial` and is adopted below.
 */
export default function ShopClient({ initial }: { initial: ShopParams }) {
  const router = useRouter();
  const catalog = useCatalog();
  const { products, categories } = catalog;

  const initialStr = paramsToString(initial);
  const [paramStr, setParamStr] = useState(initialStr);
  const [prevInitialStr, setPrevInitialStr] = useState(initialStr);
  if (initialStr !== prevInitialStr) {
    // URL changed outside our own filter clicks (back button, header
    // search, bottom-nav Offer…) — adopt it. When our own click caused
    // the navigation, initialStr equals paramStr and this is a no-op.
    setPrevInitialStr(initialStr);
    if (initialStr !== paramStr) setParamStr(initialStr);
  }

  const params = new URLSearchParams(paramStr);
  const q = params.get("q") ?? "";
  const cat = params.get("cat") ?? "all";
  const sale = params.get("sale") === "1";
  const gender = params.get("gender") ?? "";
  const sortParam = params.get("sort") as SortKey | null;
  const sort: SortKey =
    sortParam && SORTS.some((s) => s.key === sortParam) ? sortParam : "featured";

  const filtered = useMemo(() => {
    let list = q ? catalogSearch(catalog, q) : products;
    if (cat !== "all") list = list.filter((p) => p.category === cat);
    if (sale) list = list.filter((p) => p.oldPrice !== undefined);
    if (gender === "mens")
      list = list.filter((p) => p.gender === "men" || p.gender === "unisex");
    if (gender === "womens")
      list = list.filter((p) => p.gender === "women" || p.gender === "unisex");
    // Kids (2026-12-24): no kids products in the catalog yet. Filter
    // honestly (future kids products will appear here automatically)
    // and show a coming-soon empty state below — no dummy products.
    if (gender === "kids")
      list = list.filter((p) => (p.gender as string) === "kids");
    return sortProducts(list, sort);
  }, [q, cat, sale, gender, sort, catalog, products]);

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(paramStr);
    if (value === null || value === "all" || value === "featured") next.delete(key);
    else next.set(key, value);
    const nextStr = next.toString();
    setParamStr(nextStr);
    router.push(`/shop${nextStr ? `?${nextStr}` : ""}`, { scroll: false });
  };

  return (
    <div className="pb-[150px]">
      {/* Owner (2026-12-25): no big coffee band eating vertical space —
          just the section name, small and centered, no description
          lines above or below it. */}
      <div data-page-header>
        <div className="mx-auto max-w-7xl px-4 pt-9 pb-2 text-center sm:px-6 sm:pt-12">
          <h1 className="font-heading text-[30px] leading-none font-semibold tracking-[0.02em] text-chocolate italic sm:text-[38px]">
            {q
              ? `Results for “${q}”`
              : gender === "mens"
                ? "Mens"
                : gender === "womens"
                  ? "Womens"
                  : gender === "kids"
                    ? "Kids"
                    : sale
                      ? "Offer"
                      : "All Products"}
          </h1>
          <span aria-hidden="true" className="mt-3 flex items-center justify-center gap-2">
            <span className="h-px w-10 bg-gradient-to-r from-transparent to-tan" />
            <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
            <span className="h-px w-10 bg-gradient-to-l from-transparent to-tan" />
          </span>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
      {gender !== "kids" && (
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setParam("cat", "all")}
            style={{ borderRadius: "5px" }}
              className={`px-4 py-2 text-[11px] font-bold tracking-[0.18em] uppercase ring-1 transition duration-300 hover:-translate-y-0.5 ${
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
              style={{ borderRadius: "5px" }}
              className={`px-4 py-2 text-[11px] font-bold tracking-[0.18em] uppercase ring-1 transition duration-300 hover:-translate-y-0.5 ${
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
            style={{ borderRadius: "5px" }} className="border border-line bg-white px-3 py-2 text-[12px] font-bold tracking-[0.1em] text-ink uppercase focus:border-cocoa focus:outline-none"
          >
            {SORTS.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      )}

      {filtered.length === 0 ? (
        <div className="mt-16 flex flex-col items-center text-center">
          <span className="rounded-full bg-cream-deep p-5 ring-1 ring-line">
            <SearchX className="h-8 w-8 text-chocolate" />
          </span>
          <h2 className="font-heading mt-4 text-[28px] leading-none font-semibold text-chocolate">
            {gender === "kids" ? "Kids collection coming soon" : "No products found"}
          </h2>
          <p className="mt-2 max-w-sm text-sm text-muted">
            {gender === "kids"
              ? "We have not launched kids' leather pieces yet — this collection is on its way. In the meantime, explore our Mens and Womens collections."
              : "Try a different search term or browse a category — every piece is in stock and ready to ship."}
          </p>
          <button
            type="button"
            onClick={() => {
              setParamStr("");
              router.push("/shop");
            }}
            className="mt-5 rounded-full bg-[var(--color-button-bg)] px-6 py-3 text-sm font-semibold text-[var(--color-button-text)] transition hover:bg-[var(--color-button-hover)]"
          >
            Browse All Products
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-5">
          {filtered.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      )}
    </div>
      </div>
  );
}
