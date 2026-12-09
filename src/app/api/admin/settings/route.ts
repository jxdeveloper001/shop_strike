// Admin: site customization settings (theme, logo, header, footer).
// GET returns the merged settings (DB values over the live defaults).
// PUT saves one section: { key: "theme"|"logo"|"header"|"footer", value }.
// DELETE ?key=... restores that section to its default.
import { revalidateTag } from "next/cache";
import { jsonError } from "@/lib/api-helpers";
import { adminGuard } from "@/lib/admin-guard";
import { getCatalog } from "@/lib/catalog-server";
import { DEFAULT_SETTINGS } from "@/lib/catalog-types";

const KEYS = ["theme", "logo", "header", "footer"] as const;
type SettingsKey = (typeof KEYS)[number];

export async function GET() {
  const g = await adminGuard();
  if (g instanceof Response) return g;
  const catalog = await getCatalog();
  return Response.json({ settings: catalog.settings });
}

export async function PUT(req: Request) {
  const g = await adminGuard();
  if (g instanceof Response) return g;
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return jsonError(400, "bad_json", "Request body must be valid JSON.");
  }
  const key = body.key as SettingsKey;
  if (!KEYS.includes(key)) return jsonError(400, "validation", "key must be theme, logo, header or footer.");
  if (!body.value || typeof body.value !== "object" || Array.isArray(body.value))
    return jsonError(400, "validation", "value must be an object.");
  // Merge with the current section so partial saves keep the rest.
  const catalog = await getCatalog();
  const merged = { ...(catalog.settings[key] as Record<string, unknown>), ...(body.value as Record<string, unknown>) };
  const { error } = await g.svc
    .from("site_settings")
    .upsert({ key, value: merged, updated_at: new Date().toISOString() }, { onConflict: "key" });
  if (error) {
    console.error("[ADMIN-DIAG] settings PUT db error:", JSON.stringify({ message: error.message, code: error.code, details: error.details, hint: error.hint }));
    return jsonError(500, "db_error", "Could not save the setting.");
  }
  revalidateTag("catalog", "max");
  return Response.json({ key, value: merged });
}

export async function DELETE(req: Request) {
  const g = await adminGuard();
  if (g instanceof Response) return g;
  const key = new URL(req.url).searchParams.get("key") as SettingsKey;
  if (!KEYS.includes(key)) return jsonError(400, "validation", "key must be theme, logo, header or footer.");
  const { error } = await g.svc.from("site_settings").delete().eq("key", key);
  if (error) return jsonError(500, "db_error", "Could not restore the default.");
  revalidateTag("catalog", "max");
  return Response.json({ key, value: DEFAULT_SETTINGS[key] });
}
