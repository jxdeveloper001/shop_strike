// Admin: single product — read, update, delete. Master admin only.
import { revalidateTag } from "next/cache";
import { jsonError } from "@/lib/api-helpers";
import { adminGuard } from "@/lib/admin-guard";
import { productToRow, rowToProduct } from "@/lib/catalog-server";
import { validateProductInput } from "@/lib/admin-products";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const g = await adminGuard();
  if (g instanceof Response) return g;
  const { id } = await ctx.params;
  const { data, error } = await g.svc.from("products").select("*").eq("id", id).maybeSingle();
  if (error) return jsonError(500, "db_error", "Could not load the product.");
  if (!data) return jsonError(404, "not_found", "Product not found.");
  return Response.json({ product: rowToProduct(data as Record<string, unknown>) });
}

export async function PUT(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const g = await adminGuard();
  if (g instanceof Response) return g;
  const { id } = await ctx.params;
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return jsonError(400, "bad_json", "Request body must be valid JSON.");
  }
  const v = validateProductInput(body);
  if (!v.ok) return jsonError(400, "validation", v.error);
  const { data: cat } = await g.svc
    .from("categories")
    .select("slug")
    .eq("slug", v.data.category)
    .maybeSingle();
  if (!cat) return jsonError(400, "validation", "That category does not exist. Create it first.");
  const row = { ...productToRow(v.data), updated_at: new Date().toISOString() };
  const { data, error } = await g.svc
    .from("products")
    .update(row)
    .eq("id", id)
    .select("*")
    .maybeSingle();
  if (error) return jsonError(500, "db_error", "Could not update the product.");
  if (!data) return jsonError(404, "not_found", "Product not found.");
  revalidateTag("catalog", "max");
  return Response.json({ product: rowToProduct(data as Record<string, unknown>) });
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const g = await adminGuard();
  if (g instanceof Response) return g;
  const { id } = await ctx.params;
  const { data, error } = await g.svc.from("products").delete().eq("id", id).select("id").maybeSingle();
  if (error) return jsonError(500, "db_error", "Could not delete the product.");
  if (!data) return jsonError(404, "not_found", "Product not found.");
  revalidateTag("catalog", "max");
  return Response.json({ deleted: id });
}
