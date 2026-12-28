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

/**
 * Image correction layer (2026-12-25, owner order: image = label,
 * leather only). The DB was seeded with placeholder photos: silver
 * metal-bracelet watches, a navy backpack as a "money bag", a quilted
 * logo bag as a tote, and a hero banner full of metal watches. The
 * owner ordered those gone ("আমরা leather-এর করতেছি, silver-এর না").
 * Until the DB rows themselves are edited in admin, known wrong
 * image URLs are swapped here for verified leather/label-matching
 * photos (each replacement was visually checked). Admin uploads with
 * new URLs are untouched — only these exact known placeholders map.
 */
const IMAGE_CORRECTIONS: [string, string][] = [
  // silver metal chronograph -> tan leather-strap watch
  ["photo-1523170335258-f5ed11844a49", "photo-1495856458515-0637185db551"],
  // silver metal watch -> brown leather-strap chronograph
  ["photo-1547996160-81dfa63595aa", "photo-1622434641406-a158123450f9"],
  // dark mesh-strap watch -> brown leather vintage watch
  ["photo-1434056886845-dac89ffe9b56", "photo-1524805444758-089113d48a6d"],
  // quilted logo bag -> black leather tote
  ["photo-1548036328-c9fa89d128fa", "photo-1614179689702-355944cd0918"],
  // navy fabric backpack -> brown leather messenger bag
  ["photo-1553062407-98eeb64c6a62", "photo-1473188588951-666fce8e7c68"],
  // grey handbag + watch + phone -> grey leather satchel
  ["photo-1559563458-527698bf5295", "photo-1605733513597-a8f8341084e6"],
  // hero banner of metal watches -> brown leather chronograph
  [
    "/hero/banner-watches.jpg",
    "https://images.unsplash.com/photo-1622434641406-a158123450f9?q=80&w=1600&auto=format&fit=crop",
  ],
];

const U = (id: string) =>
  `https://images.unsplash.com/${id}?q=80&w=1000&auto=format&fit=crop`;

/** Per-product verified image sets (label = image, leather only). */
const PRODUCT_IMAGE_OVERRIDES: Record<string, string[]> = {
  // white dial + tan leather strap, as described
  "watch-classic": [U("photo-1524592094714-0f0654e20314"), U("photo-1495856458515-0637185db551")],
  "watch-minimal": [U("photo-1495856458515-0637185db551"), U("photo-1524592094714-0f0654e20314")],
  "acc-watchstrap": [U("photo-1495856458515-0637185db551"), U("photo-1524592094714-0f0654e20314")],
  // black leather tote
  "tote-avenue": [U("photo-1614179689702-355944cd0918"), U("photo-1606522754091-a3bbf9ad4cb3")],
  // chain-strap crossbody
  "crossbody-rio": [U("photo-1590739225287-bd31519780c3"), U("photo-1590874103328-eac38a683ce7")],
  // brown leather messenger-style money bag
  "moneybag-voyager": [U("photo-1473188588951-666fce8e7c68")],
  // flat grey leather document satchel
  "moneybag-doc": [U("photo-1605733513597-a8f8341084e6"), U("photo-1473188588951-666fce8e7c68")],
  // leather backpack
  "acc-backpack": [U("photo-1547949003-9792a18a2601")],
  // mini satchel
  "acc-satchel": [U("photo-1606522754091-a3bbf9ad4cb3"), U("photo-1605733513597-a8f8341084e6")],
};

function correctImage(src: string): string {
  let out = src;
  for (const [from, to] of IMAGE_CORRECTIONS) out = out.split(from).join(to);
  return out;
}

function correctCatalog(data: CatalogData): CatalogData {
  return {
    ...data,
    products: data.products.map((p) => ({
      ...p,
      // 2026-12-28 load fix: specs are not rendered anywhere in the
      // storefront (details specs table removed 2026-12-25) but were
      // 13 KB of the 37 KB catalog serialized into every page.
      // Admin reads specs via its own queries, unaffected.
      specs: [],
      images: PRODUCT_IMAGE_OVERRIDES[p.id] ?? p.images.map(correctImage),
      colorImages: p.colorImages
        ? Object.fromEntries(
            Object.entries(p.colorImages).map(([k, v]) => [
              k === "Silver" ? "Tan" : k,
              correctImage(v),
            ]),
          )
        : p.colorImages,
      // "Silver" is not a leather colour — the strap is tan.
      colors: p.colors
        .map((c) => (c.name === "Silver" ? { name: "Tan", hex: "#A9743F" } : c))
        .filter((c, i, arr) => arr.findIndex((x) => x.name === c.name) === i),
    })),
    categories: data.categories.map((c) => ({
      ...c,
      // Owner 2026-12-26: Shoes/Belts tile photos were pure-white
      // background and blended into the page — swap to the premium
      // cream/coffee hero shots (cropped right in CategoryGrid).
      image:
        c.slug === "wallets"
          ? "/wallets/wallet-tan-bifold.jpg"
          : c.slug === "shoes"
            ? "/hero/banner-shoes.jpg"
            : c.slug === "belts"
              ? "/hero/banner-belts.jpg"
              : correctImage(c.image),
    })),
    banners: data.banners.map(correctImage),
  };
}

function staticCatalog(): CatalogData {
  return correctCatalog({
    products: staticProducts,
    categories: staticCategories,
    banners: staticBanners,
    settings: DEFAULT_SETTINGS,
  });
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
  // 2026-12-28 load fix: stale was 60s, so the edge revalidated the
  // prerender constantly (Age: 0 / PRERENDER on every hit from
  // Dhaka). Admin edits still appear instantly via revalidateTag;
  // the longer windows only affect passive revalidation.
  cacheLife({ stale: 1800, revalidate: 1800, expire: 86400 });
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
    return correctCatalog({
      // An empty products table means "not seeded yet" — fall back to
      // the static catalog rather than an empty shop.
      products: products.length > 0 ? products : staticProducts,
      categories:
        dbCategories.length > 0
          ? [...dbCategories, FRESH_COLLECTION]
          : staticCategories,
      banners: banners.length > 0 ? banners : staticBanners,
      settings: mergeSettings(settingsRows),
    });
  } catch {
    return staticCatalog();
  }
}
