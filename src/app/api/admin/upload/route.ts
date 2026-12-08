// Admin: image upload to Supabase Storage (bucket shop-strike-media).
// Accepts multipart form-data: file (image, max 5 MB) + folder
// (products | categories | banners | logos). Returns the public URL.
// Server-side only — the service-role key never leaves the server.
import { jsonError } from "@/lib/api-helpers";
import { adminGuard } from "@/lib/admin-guard";
import { getSupabaseUrl } from "@/lib/supabase/config";

const BUCKET = "shop-strike-media";
const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXT = new Set(["jpg", "jpeg", "png", "webp", "gif", "avif"]);
const FOLDERS = new Set(["products", "categories", "banners", "logos"]);

export async function POST(req: Request) {
  const g = await adminGuard();
  if (g instanceof Response) return g;
  const { svc } = g;
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return jsonError(400, "bad_form", "Request must be multipart form-data with a file.");
  }
  const file = form.get("file");
  if (!(file instanceof File)) return jsonError(400, "validation", "No image file was uploaded.");
  if (!file.type.startsWith("image/"))
    return jsonError(400, "validation", "Only image files are allowed.");
  if (file.size === 0) return jsonError(400, "validation", "The image file is empty.");
  if (file.size > MAX_BYTES)
    return jsonError(400, "validation", "Image must be 5 MB or smaller.");
  const folderRaw = form.get("folder");
  const folder = typeof folderRaw === "string" && FOLDERS.has(folderRaw) ? folderRaw : "products";
  const ext = (file.name.split(".").pop() ?? "").toLowerCase();
  if (!ALLOWED_EXT.has(ext))
    return jsonError(400, "validation", "Image must be JPG, PNG, WebP, GIF or AVIF.");
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const bytes = new Uint8Array(await file.arrayBuffer());
  const { error } = await svc.storage.from(BUCKET).upload(path, bytes, {
    contentType: file.type,
    upsert: false,
  });
  if (error) return jsonError(500, "upload_failed", "Could not store the image. Check the storage bucket exists.");
  const { data } = svc.storage.from(BUCKET).getPublicUrl(path);
  const url = data.publicUrl || `${getSupabaseUrl()}/storage/v1/object/public/${BUCKET}/${path}`;
  return Response.json({ url, path }, { status: 201 });
}
