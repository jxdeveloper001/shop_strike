// Admin: banner list + create. Master admin only.
import { revalidateTag } from "next/cache";
import { jsonError } from "@/lib/api-helpers";
import { adminGuard } from "@/lib/admin-guard";

export type BannerItem = { id: string; image: string; sort_order: number };

function toBanner(r: Record<string, unknown>): BannerItem {
  return { id: String(r.id), image: String(r.image), sort_order: Number(r.sort_order ?? 0) };
}

export async function GET(req: Request) {
  const g = await adminGuard();
  if (g instanceof Response) return g;
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") ?? "").trim();
  let query = g.svc.from("banners").select("*").order("sort_order", { ascending: true });
  if (q) query = query.ilike("image", `%${q}%`);
  const { data, error } = await query;
  if (error) return jsonError(500, "db_error", "Could not load banners.");
  return Response.json({ banners: (data ?? []).map(toBanner) });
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
  const image = typeof body.image === "string" ? body.image.trim() : "";
  if (!image) return jsonError(400, "validation", "A banner image is required.");
  const { data: maxRow } = await g.svc
    .from("banners")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  const sortOrder = (maxRow?.sort_order as number | undefined) ?? -1;
  const { data, error } = await g.svc
    .from("banners")
    .insert({ image, sort_order: sortOrder + 1 })
    .select("*")
    .single();
  if (error) return jsonError(500, "db_error", "Could not create the banner.");
  revalidateTag("catalog", "max");
  return Response.json({ banner: toBanner(data as Record<string, unknown>) }, { status: 201 });
}
