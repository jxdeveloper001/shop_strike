// Server-only catalog loader: reads products / categories / banners /
// site settings from Supabase (service role) and falls back to the static
// products.ts data when the DB is unavailable or a table is empty — so
// the storefront never breaks.
//
// The result is cached with "use cache" (tag "catalog") so the site
// stays fast and prerenderable under cacheComponents. Admin mutations
// call revalidateTag("catalog") (see the /api/admin routes), so an
// admin edit appears on the site on the very next request — no rebuild.
import { cache } from "react";
import { cacheLife, cacheTag } from "next/cache";
import {
  categories as staticCategories,
  heroBanners as staticBanners,
  products as staticProducts,
  type Category,
  type Product,
} from "@/data/products";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import {
  DEFAULT_SETTINGS,
  type CatalogData,
  type SiteSettings,
} from "@/lib/catalog-types";

/** The virtual "fresh-collection" category (isNew products). It is NOT
 *  stored in the DB — the loader appends it so the storefront keeps
 *  working exactly as before, and the admin cannot delete it. */
const FRESH_COLLECTION: Category = {
  slug: "fresh-collection",
  name: "FRESH COLLECTION",
  tagline: "Just landed, just for you",
  image: "/shoes/bow-detail-loafers.jpg",
};

export function rowToProduct(r: Record<string, unknown>): Product {
  return {
    id: String(r.id),
    name: String(r.name),
    category: String(r.category),
    gender: (r.gender as Product["gender"]) ?? undefined,
    price: Number(r.price),
    oldPrice: r.old_price != null ? Number(r.old_price) : undefined,
    rating: Number(r.rating ?? 0),
    reviews: Number(r.reviews ?? 0),
    badge: (r.badge as string) ?? undefined,
    isNew: Boolean(r.is_new),
    colors: (r.colors as Product["colors"]) ?? [],
    colorImages: (r.color_images as Product["colorImages"]) ?? undefined,
    sizes: (r.sizes as string[]) ?? [],
    description: String(r.description ?? ""),
    specs: (r.specs as Product["specs"]) ?? [],
    images: (r.images as string[]) ?? [],
    stock: r.stock != null ? Number(r.stock) : undefined,
  };
}

export function rowToCategory(r: Record<string, unknown>): Category {
  return {
    slug: String(r.slug),
    name: String(r.name),
    tagline: String(r.tagline ?? ""),
    image: String(r.image ?? ""),
  };
}

/** Product (camelCase, as the admin UI and storefront use it) -> DB row. */
export function productToRow(p: Partial<Product> & { stock?: number }): Record<string, unknown> {
  const row: Record<string, unknown> = {};
  if (p.id !== undefined) row.id = p.id;
  if (p.name !== undefined) row.name = p.name;
  if (p.category !== undefined) row.category = p.category;
  if (p.gender !== undefined) row.gender = p.gender ?? null;
  if (p.price !== undefined) row.price = p.price;
  if (p.oldPrice !== undefined) row.old_price = p.oldPrice ?? null;
  if (p.rating !== undefined) row.rating = p.rating;
  if (p.reviews !== undefined) row.reviews = p.reviews;
  if (p.badge !== undefined) row.badge = p.badge ?? null;
  if (p.isNew !== undefined) row.is_new = p.isNew;
  if (p.colors !== undefined) row.colors = p.colors;
  if (p.colorImages !== undefined) row.color_images = p.colorImages ?? {};
  if (p.sizes !== undefined) row.sizes = p.sizes;
  if (p.description !== undefined) row.description = p.description;
  if (p.specs !== undefined) row.specs = p.specs;
  if (p.images !== undefined) row.images = p.images;
  if (p.stock !== undefined) row.stock = p.stock;
  return row;
}

function mergeSettings(db: Record<string, unknown> | null): SiteSettings {
  const d = DEFAULT_SETTINGS;
  const get = (key: string) =>
    db && typeof db[key] === "object" && db[key] !== null
      ? (db[key] as Record<string, unknown>)
      : {};
  return {
    theme: { ...d.theme, ...(get("theme") as object) },
    logo: { ...d.logo, ...(get("logo") as object) },
    header: {
      navLinks: (get("header").navLinks as SiteSettings["header"]["navLinks"]) ?? d.header.navLinks,
      icons: (get("header").icons as SiteSettings["header"]["icons"]) ?? d.header.icons,
    },
    footer: {
      tagline: (get("footer").tagline as string) ?? d.footer.tagline,
      sections: { ...d.footer.sections, ...((get("footer").sections as object) ?? {}) },
      quickLinks: (get("footer").quickLinks as SiteSettings["footer"]["quickLinks"]) ?? d.footer.quickLinks,
      contactEmail: (get("footer").contactEmail as string) ?? d.footer.contactEmail,
      contactLocation: (get("footer").contactLocation as string) ?? d.footer.contactLocation,
      socials: { ...d.footer.socials, ...((get("footer").socials as object) ?? {}) },
    },
  };
}

function staticCatalog(): CatalogData {
  return {
    products: staticProducts,
    categories: staticCategories,
    banners: staticBanners,
    settings: DEFAULT_SETTINGS,
  };
}

/**
 * Cached catalog (2026-12-24 perf round — the "use cache" the comments
 * always claimed, now real):
 * - `"use cache"` + `cacheTag("catalog")`: one shared server cache entry;
 *   the admin routes' existing `revalidateTag("catalog", "max")` calls
 *   now actually invalidate it, so an admin edit shows on the next
 *   request with no rebuild.
 * - `cacheLife`: fresh for 5 min, then stale-while-revalidate; hard
 *   expiry after 1 h. (No force-dynamic anywhere — cacheComponents
 *   rules.)
 * - React `cache()` wrapper: layout + page + CategoryGrid calling
 *   getCatalog() in the same render share ONE load instead of three
 *   (was 12 Supabase queries per regeneration).
 * - 4 s timeout inside loadCatalog: if Supabase is paused/unreachable
 *   the static catalog renders fast instead of hanging regeneration.
 *   (A fallback result is cached like any other; the 5-min revalidate
 *   or any admin edit replaces it once the DB is back.)
 */
export const getCatalog = cache(async (): Promise<CatalogData> => {
  "use cache";
  cacheTag("catalog");
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  return loadCatalog();
});

const DB_TIMEOUT_MS = 4000;

async function loadCatalog(): Promise<CatalogData> {
  const svc = getSupabaseServiceClient();
  if (!svc) return staticCatalog();
  try {
    const queries = Promise.all([
      svc.from("products").select("*").order("sort_order", { ascending: true }),
      svc.from("categories").select("*").order("sort_order", { ascending: true }),
      svc.from("banners").select("*").order("sort_order", { ascending: true }),
      svc.from("site_settings").select("key, value"),
    ]);
    const timeout = new Promise<null>((resolve) =>
      setTimeout(() => resolve(null), DB_TIMEOUT_MS),
    );
    const result = await Promise.race([queries, timeout]);
    if (result === null) return staticCatalog();
    const [pRes, cRes, bRes, sRes] = result;
    if (pRes.error || cRes.error || bRes.error || sRes.error) return staticCatalog();
    const products = (pRes.data ?? []).map(rowToProduct);
    const dbCategories = (cRes.data ?? []).map(rowToCategory);
    const banners = (bRes.data ?? []).map((r) => String((r as Record<string, unknown>).image));
    const settingsRows: Record<string, unknown> = {};
    for (const row of sRes.data ?? []) {
      const r = row as Record<string, unknown>;
      settingsRows[String(r.key)] = r.value;
    }
    return {
      // An empty products table means "not seeded yet" — fall back to
      // the static catalog rather than an empty shop.
      products: products.length > 0 ? products : staticProducts,
      categories:
        dbCategories.length > 0
          ? [...dbCategories, FRESH_COLLECTION]
          : staticCategories,
      banners: banners.length > 0 ? banners : staticBanners,
      settings: mergeSettings(settingsRows),
    };
  } catch {
    return staticCatalog();
  }
}
