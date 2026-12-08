// Admin: single category — read, update, delete. Master admin only.
// The slug never changes (products reference it). Delete is blocked
// while any product still uses the category.
import { revalidateTag } from "next/cache";
import { jsonError } from "@/lib/api-helpers";
import { adminGuard } from "@/lib/admin-guard";
import { rowToCategory } from "@/lib/catalog-server";

export async function GET(_req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const g = await adminGuard();
  if (g instanceof Response) return g;
  const { slug } = await ctx.params;
  const { data, error } = await g.svc.from("categories").select("*").eq("slug", slug).maybeSingle();
  if (error) return jsonError(500, "db_error", "Could not load the category.");
  if (!data) return jsonError(404, "not_found", "Category not found.");
  return Response.json({ category: rowToCategory(data as Record<string, unknown>) });
}

export async function PUT(req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const g = await adminGuard();
  if (g instanceof Response) return g;
  const { slug } = await ctx.params;
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return jsonError(400, "bad_json", "Request body must be valid JSON.");
  }
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name) return jsonError(400, "validation", "Category name is required.");
  const image = typeof body.image === "string" ? body.image.trim() : "";
  if (!image) return jsonError(400, "validation", "A category image is required.");
  const tagline = typeof body.tagline === "string" ? body.tagline.trim() : "";
  const { data, error } = await g.svc
    .from("categories")
    .update({ name, tagline, image, updated_at: new Date().toISOString() })
    .eq("slug", slug)
    .select("*")
    .maybeSingle();
  if (error) return jsonError(500, "db_error", "Could not update the category.");
  if (!data) return jsonError(404, "not_found", "Category not found.");
  revalidateTag("catalog", "max");
  return Response.json({ category: rowToCategory(data as Record<string, unknown>) });
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const g = await adminGuard();
  if (g instanceof Response) return g;
  const { slug } = await ctx.params;
  const { count } = await g.svc
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("category", slug);
  if ((count ?? 0) > 0)
    return jsonError(
      400,
      "in_use",
      `This category still has ${count} product(s). Move or delete them first.`,
    );
  const { data, error } = await g.svc
    .from("categories")
    .delete()
    .eq("slug", slug)
    .select("slug")
    .maybeSingle();
  if (error) return jsonError(500, "db_error", "Could not delete the category.");
  if (!data) return jsonError(404, "not_found", "Category not found.");
  revalidateTag("catalog", "max");
  return Response.json({ deleted: slug });
}
