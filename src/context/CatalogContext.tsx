// Catalog context — the storefront's data source. The root layout
// (server) loads the DB catalog and passes it in as `initial`; every
// storefront component reads products / categories / banners / settings
// from here instead of importing the static catalog directly. When the
// DB is unavailable the initial value IS the static catalog, so the site
// renders identically either way. No design or behaviour changes here —
// only where the data comes from.
"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Category, Product } from "@/data/products";
import { DEFAULT_SETTINGS, type CatalogData } from "@/lib/catalog-types";

// 2026-12-24 perf round: the static catalog is NOT imported here any
// more — it used to ship the whole 41-product catalog inside the client
// JS bundle (~30 KB) even though the layout always passes the real
// catalog in as `initial`. The static fallback lives server-side only
// (catalog-server.ts). This empty default is never rendered in
// practice: CatalogProvider wraps the entire app in the root layout.
const EMPTY_CATALOG: CatalogData = {
  products: [],
  categories: [],
  banners: [],
  settings: DEFAULT_SETTINGS,
};

const CatalogContext = createContext<CatalogData>(EMPTY_CATALOG);

export function CatalogProvider({
  initial,
  children,
}: {
  initial: CatalogData;
  children: ReactNode;
}) {
  return <CatalogContext.Provider value={initial}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogData {
  return useContext(CatalogContext);
}

/** Same lookups as products.ts, but over a given catalog. */
export function catalogProduct(catalog: CatalogData, id: string): Product | undefined {
  return catalog.products.find((p) => p.id === id);
}

export function catalogCategory(catalog: CatalogData, slug: string): Category | undefined {
  return catalog.categories.find((c) => c.slug === slug);
}

export function catalogRelated(catalog: CatalogData, product: Product, count = 4): Product[] {
  return catalog.products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .concat(catalog.products.filter((p) => p.category !== product.category))
    .slice(0, count);
}

export function catalogSearch(catalog: CatalogData, query: string): Product[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return catalog.products.filter((p) => {
    const cat = catalogCategory(catalog, p.category)?.name.toLowerCase() ?? "";
    return (
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      cat.includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.badge?.toLowerCase().includes(q)
    );
  });
}
