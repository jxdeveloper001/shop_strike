// Admin: single banner — read, replace, delete. Master admin only.
import { revalidateTag } from "next/cache";
import { jsonError } from "@/lib/api-helpers";
import { adminGuard } from "@/lib/admin-guard";

function toBanner(r: Record<string, unknown>) {
  return { id: String(r.id), image: String(r.image), sort_order: Number(r.sort_order ?? 0) };
}

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const g = await adminGuard();
  if (g instanceof Response) return g;
  const { id } = await ctx.params;
  const { data, error } = await g.svc.from("banners").select("*").eq("id", id).maybeSingle();
  if (error) return jsonError(500, "db_error", "Could not load the banner.");
  if (!data) return jsonError(404, "not_found", "Banner not found.");
  return Response.json({ banner: toBanner(data as Record<string, unknown>) });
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
  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (body.image !== undefined) {
    const image = typeof body.image === "string" ? body.image.trim() : "";
    if (!image) return jsonError(400, "validation", "A banner image is required.");
    patch.image = image;
  }
  if (body.sort_order !== undefined) {
    const n = Number(body.sort_order);
    if (!Number.isFinite(n) || !Number.isInteger(n))
      return jsonError(400, "validation", "Sort order must be a whole number.");
    patch.sort_order = n;
  }
  const { data, error } = await g.svc
    .from("banners")
    .update(patch)
    .eq("id", id)
    .select("*")
    .maybeSingle();
  if (error) return jsonError(500, "db_error", "Could not update the banner.");
  if (!data) return jsonError(404, "not_found", "Banner not found.");
  revalidateTag("catalog", "max");
  return Response.json({ banner: toBanner(data as Record<string, unknown>) });
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const g = await adminGuard();
  if (g instanceof Response) return g;
  const { id } = await ctx.params;
  const { data, error } = await g.svc.from("banners").delete().eq("id", id).select("id").maybeSingle();
  if (error) return jsonError(500, "db_error", "Could not delete the banner.");
  if (!data) return jsonError(404, "not_found", "Banner not found.");
  revalidateTag("catalog", "max");
  return Response.json({ deleted: id });
}
