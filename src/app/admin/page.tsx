"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Banknote,
  Clock,
  Image as ImageIcon,
  LayoutGrid,
  Package,
  ShoppingBag,
} from "lucide-react";
import { formatBDT } from "@/data/products";
import { ApiError, apiJson, type OverviewData } from "@/components/admin/api";
import { AdminButton, EmptyState, NotAuthorized } from "@/components/admin/ui";

function StatCard({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: typeof Package;
  label: string;
  value: string;
  href?: string;
}) {
  const inner = (
    <>
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cream-deep text-cocoa">
        <Icon className="h-5 w-5" />
      </div>
      <p className="mt-3 font-display text-2xl font-semibold text-chocolate">{value}</p>
      <p className="mt-0.5 text-[13px] font-medium text-muted">{label}</p>
    </>
  );
  const cls =
    "rounded-3xl bg-white p-5 ring-1 ring-line transition hover:shadow-md";
  return href ? (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  ) : (
    <div className={cls}>{inner}</div>
  );
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setForbidden(false);
    setError(null);
    try {
      const d = await apiJson<OverviewData>("/api/admin/overview");
      setData(d);
    } catch (e) {
      if (e instanceof ApiError && e.isForbidden) setForbidden(true);
      else setError(e instanceof Error ? e.message : "Could not load the overview.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => void load(), 0);
    return () => clearTimeout(t);
  }, [load]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-3xl bg-white ring-1 ring-line" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-3xl bg-white ring-1 ring-line" />
      </div>
    );
  }

  if (forbidden) return <NotAuthorized onRetry={load} />;

  if (error || !data) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Could not load the overview"
        text={error ?? "Something went wrong while loading the dashboard."}
        action={<AdminButton onClick={load}>Retry</AdminButton>}
      />
    );
  }

  const { counts, revenue, recentOrders } = data;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        <StatCard icon={Package} label="Products" value={String(counts.products)} href="/admin/products" />
        <StatCard icon={LayoutGrid} label="Categories" value={String(counts.categories)} href="/admin/categories" />
        <StatCard icon={ImageIcon} label="Banners" value={String(counts.banners)} href="/admin/banners" />
        <StatCard icon={ShoppingBag} label="Orders" value={String(counts.orders)} />
        <StatCard icon={Clock} label="Pending orders" value={String(counts.pendingOrders)} />
        <StatCard icon={Banknote} label="Total revenue" value={formatBDT(revenue)} />
      </div>

      <section className="rounded-3xl bg-white ring-1 ring-line">
        <div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-6">
          <h2 className="font-display text-lg font-semibold text-chocolate">Recent orders</h2>
          <span className="rounded-full bg-cream-deep px-3 py-1 text-xs font-semibold text-cocoa">
            {recentOrders.length} shown
          </span>
        </div>
        {recentOrders.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-muted">
            No orders yet — new orders will appear here.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="text-xs tracking-wide text-muted uppercase">
                  <th className="px-5 py-3 font-semibold sm:px-6">Order</th>
                  <th className="px-3 py-3 font-semibold">Customer</th>
                  <th className="px-3 py-3 font-semibold">Phone</th>
                  <th className="px-3 py-3 font-semibold">Total</th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold sm:px-6">Date</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((o) => (
                  <tr key={o.id} className="border-t border-line/70">
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-chocolate sm:px-6">
                      #{o.id.slice(0, 8)}
                    </td>
                    <td className="px-3 py-3.5 font-medium text-ink">{o.customer_name}</td>
                    <td className="px-3 py-3.5 text-muted">{o.phone}</td>
                    <td className="px-3 py-3.5 font-semibold text-chocolate">{formatBDT(Number(o.total))}</td>
                    <td className="px-3 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                          o.status === "pending"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {o.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-muted sm:px-6">{formatDate(o.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
