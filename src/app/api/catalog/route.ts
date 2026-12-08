// Public catalog: the storefront's data source. Returns the DB catalog
// (products, categories, banners, settings) with the static catalog as
// fallback when the DB is unavailable — so the site always renders.
import { getCatalog } from "@/lib/catalog-server";

export async function GET() {
  const catalog = await getCatalog();
  return Response.json(catalog, {
    headers: { "cache-control": "private, max-age=60" },
  });
}
