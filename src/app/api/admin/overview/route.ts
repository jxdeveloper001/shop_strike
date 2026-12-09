// Admin: overview stats + recent orders. Master admin only.
import { jsonError } from "@/lib/api-helpers";
import { adminGuard } from "@/lib/admin-guard";

export async function GET() {
  const g = await adminGuard();
  if (g instanceof Response) return g;
  const { svc } = g;
  const [p, c, b, o] = await Promise.all([
    svc.from("products").select("id", { count: "exact", head: true }),
    svc.from("categories").select("slug", { count: "exact", head: true }),
    svc.from("banners").select("id", { count: "exact", head: true }),
    svc.from("orders").select("id, customer_name, phone, total, status, created_at").order("created_at", { ascending: false }).limit(8),
  ]);
  if (p.error || c.error || b.error || o.error) {
    console.error("[ADMIN-DIAG] overview GET db errors:", JSON.stringify({
      products: p.error ? { message: p.error.message, code: p.error.code, details: p.error.details, hint: p.error.hint } : null,
      categories: c.error ? { message: c.error.message, code: c.error.code, details: c.error.details, hint: c.error.hint } : null,
      banners: b.error ? { message: b.error.message, code: b.error.code, details: b.error.details, hint: b.error.hint } : null,
      orders: o.error ? { message: o.error.message, code: o.error.code, details: o.error.details, hint: o.error.hint } : null,
    }));
    return jsonError(500, "db_error", "Could not load the overview.");
  }
  const { data: totals } = await svc.from("orders").select("total, status");
  const revenue = (totals ?? []).reduce((s, r) => s + Number((r as Record<string, unknown>).total ?? 0), 0);
  const pending = (totals ?? []).filter((r) => (r as Record<string, unknown>).status === "pending").length;
  return Response.json({
    counts: {
      products: p.count ?? 0,
      categories: c.count ?? 0,
      banners: b.count ?? 0,
      orders: totals?.length ?? 0,
      pendingOrders: pending,
    },
    revenue,
    recentOrders: (o.data ?? []).map((r) => {
      const row = r as Record<string, unknown>;
      return {
        id: String(row.id),
        customer_name: String(row.customer_name ?? ""),
        phone: String(row.phone ?? ""),
        total: Number(row.total ?? 0),
        status: String(row.status ?? "pending"),
        created_at: String(row.created_at ?? ""),
      };
    }),
  });
}
