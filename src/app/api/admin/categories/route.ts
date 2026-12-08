// Admin: category list + create. Master admin only.
import { revalidateTag } from "next/cache";
import { jsonError } from "@/lib/api-helpers";
import { adminGuard, slugify } from "@/lib/admin-guard";
import { rowToCategory } from "@/lib/catalog-server";

export async function GET(req: Request) {
  const g = await adminGuard();
  if (g instanceof Response) return g;
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") ?? "").trim();
  let query = g.svc.from("categories").select("*").order("sort_order", { ascending: true });
  if (q) query = query.ilike("name", `%${q}%`);
  const { data, error } = await query;
  if (error) return jsonError(500, "db_error", "Could not load categories.");
  return Response.json({ categories: (data ?? []).map(rowToCategory) });
}

export async function POST(req: Request) {
  const g = await adminGuard();
  if (g instanceof Response) return g;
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
  const slug = slugify(name);
  if (slug === "fresh-collection")
    return jsonError(400, "validation", "That name is reserved for the Fresh Collection.");
  const { data: existing } = await g.svc.from("categories").select("slug").eq("slug", slug).maybeSingle();
  if (existing) return jsonError(400, "validation", "A category with that name already exists.");
  const { data: maxRow } = await g.svc
    .from("categories")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  const sortOrder = (maxRow?.sort_order as number | undefined) ?? -1;
  const { data, error } = await g.svc
    .from("categories")
    .insert({ slug, name, tagline, image, sort_order: sortOrder + 1 })
    .select("*")
    .single();
  if (error) return jsonError(500, "db_error", "Could not create the category.");
  revalidateTag("catalog", "max");
  return Response.json({ category: rowToCategory(data as Record<string, unknown>) }, { status: 201 });
}
