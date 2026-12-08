// Shared product validation for the admin API routes (server-only).
// validateProductInput cleans a create/update body and guarantees the
// required fields, so both /api/admin/products and /[id] use one copy.
import type { Product } from "@/data/products";

export type ProductInput = {
  name?: unknown;
  category?: unknown;
  gender?: unknown;
  price?: unknown;
  oldPrice?: unknown;
  rating?: unknown;
  reviews?: unknown;
  badge?: unknown;
  isNew?: unknown;
  colors?: unknown;
  colorImages?: unknown;
  sizes?: unknown;
  description?: unknown;
  specs?: unknown;
  images?: unknown;
  stock?: unknown;
};

export type ValidatedProduct = Omit<
  Partial<Product>,
  "name" | "category" | "price" | "images" | "stock"
> & {
  name: string;
  category: string;
  price: number;
  images: string[];
  stock: number;
};

/** Validate a create/update body. Returns the cleaned product fields. */
export function validateProductInput(body: ProductInput): {
  ok: true;
  data: ValidatedProduct;
} | { ok: false; error: string } {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name) return { ok: false, error: "Product name is required." };
  const category = typeof body.category === "string" ? body.category.trim() : "";
  if (!category) return { ok: false, error: "Category is required." };
  const price = Number(body.price);
  if (!Number.isFinite(price) || price <= 0)
    return { ok: false, error: "Price must be a number greater than 0." };
  const images = Array.isArray(body.images)
    ? body.images.filter((u): u is string => typeof u === "string" && u.trim() !== "")
    : [];
  if (images.length === 0)
    return { ok: false, error: "At least one product image is required." };
  const stock = body.stock === undefined ? 10 : Number(body.stock);
  if (!Number.isFinite(stock) || stock < 0 || !Number.isInteger(stock))
    return { ok: false, error: "Stock must be a whole number of 0 or more." };
  const colors = Array.isArray(body.colors)
    ? body.colors
        .filter(
          (c): c is { name: string; hex: string } =>
            !!c && typeof (c as { name?: unknown }).name === "string" &&
            typeof (c as { hex?: unknown }).hex === "string",
        )
        .map((c) => ({ name: c.name.trim(), hex: c.hex.trim() }))
        .filter((c) => c.name !== "" && /^#[0-9a-fA-F]{6}$/.test(c.hex))
    : [];
  const sizes = Array.isArray(body.sizes)
    ? body.sizes.filter((s): s is string => typeof s === "string").map((s) => s.trim()).filter(Boolean)
    : [];
  const specs = Array.isArray(body.specs)
    ? body.specs
        .filter(
          (s): s is { label: string; value: string } =>
            !!s && typeof (s as { label?: unknown }).label === "string" &&
            typeof (s as { value?: unknown }).value === "string",
        )
        .map((s) => ({ label: s.label.trim(), value: s.value.trim() }))
        .filter((s) => s.label !== "" && s.value !== "")
    : [];
  const colorImages =
    body.colorImages && typeof body.colorImages === "object" && !Array.isArray(body.colorImages)
      ? (body.colorImages as Record<string, string>)
      : {};
  const oldPrice =
    body.oldPrice === undefined || body.oldPrice === null || body.oldPrice === ""
      ? undefined
      : Number(body.oldPrice);
  if (oldPrice !== undefined && (!Number.isFinite(oldPrice) || oldPrice <= 0))
    return { ok: false, error: "Old price must be a number greater than 0." };
  const rating = body.rating === undefined ? 0 : Number(body.rating);
  if (!Number.isFinite(rating) || rating < 0 || rating > 5)
    return { ok: false, error: "Rating must be between 0 and 5." };
  const reviews = body.reviews === undefined ? 0 : Number(body.reviews);
  if (!Number.isFinite(reviews) || reviews < 0 || !Number.isInteger(reviews))
    return { ok: false, error: "Reviews must be a whole number of 0 or more." };
  const gender =
    body.gender === "men" || body.gender === "women" || body.gender === "unisex"
      ? body.gender
      : undefined;
  return {
    ok: true,
    data: {
      name,
      category,
      gender,
      price,
      oldPrice,
      rating,
      reviews,
      badge: typeof body.badge === "string" && body.badge.trim() !== "" ? body.badge.trim() : undefined,
      isNew: body.isNew === true,
      colors,
      colorImages,
      sizes,
      description: typeof body.description === "string" ? body.description : "",
      specs,
      images,
      stock,
    },
  };
}
