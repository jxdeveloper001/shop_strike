// Admin: product list + create. Master admin only (server-side check).
import { revalidateTag } from "next/cache";
import { jsonError } from "@/lib/api-helpers";
import { adminGuard, slugify } from "@/lib/admin-guard";
import { validateProductInput, type ProductInput } from "@/lib/admin-products";
import {
  productToRow,
  rowToProduct,
} from "@/lib/catalog-server";

export async function GET(req: Request) {
  const g = await adminGuard();
  if (g instanceof Response) return g;
  const { svc } = g;
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") ?? "").trim();
  let query = svc.from("products").select("*").order("sort_order", { ascending: true });
  if (q) query = query.ilike("name", `%${q}%`);
  const { data, error } = await query;
  if (error) {
    console.error("[ADMIN-DIAG] products GET db error:", JSON.stringify({ message: error.message, code: error.code, details: error.details, hint: error.hint }));
    return jsonError(500, "db_error", "Could not load products.");
  }
  return Response.json({ products: (data ?? []).map(rowToProduct) });
}

export async function POST(req: Request) {
  const g = await adminGuard();
  if (g instanceof Response) return g;
  const { svc } = g;
  let body: ProductInput;
  try {
    body = (await req.json()) as ProductInput;
  } catch {
    return jsonError(400, "bad_json", "Request body must be valid JSON.");
  }
  const v = validateProductInput(body);
  if (!v.ok) return jsonError(400, "validation", v.error);
  // Category must exist (real categories only — not the virtual one).
  const { data: cat } = await svc
    .from("categories")
    .select("slug")
    .eq("slug", v.data.category)
    .maybeSingle();
  if (!cat) return jsonError(400, "validation", "That category does not exist. Create it first.");
  // Unique slug from the name.
  let id = slugify(v.data.name);
  for (let n = 2; n < 100; n++) {
    const { data: existing } = await svc.from("products").select("id").eq("id", id).maybeSingle();
    if (!existing) break;
    id = `${slugify(v.data.name)}-${n}`;
  }
  const { data: maxRow } = await svc
    .from("products")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  const sortOrder = (maxRow?.sort_order as number | undefined) ?? -1;
  const row = { ...productToRow(v.data), id, sort_order: sortOrder + 1 };
  const { data, error } = await svc.from("products").insert(row).select("*").single();
  if (error) return jsonError(500, "db_error", "Could not create the product.");
  revalidateTag("catalog", "max");
  return Response.json({ product: rowToProduct(data as Record<string, unknown>) }, { status: 201 });
}
