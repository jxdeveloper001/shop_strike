"use client";

import { useCallback, useEffect, useState } from "react";
import { Package, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { formatBDT } from "@/lib/format";
import type { Product } from "@/data/products";
import { ApiError, apiJson } from "@/components/admin/api";
import { ProductForm } from "@/components/admin/ProductForm";
import {
  AdminButton,
  AdminInput,
  ConfirmDialog,
  EmptyState,
  NotAuthorized,
  SkeletonCard,
  useAdminToast,
} from "@/components/admin/ui";

function stockStyle(stock: number | undefined) {
  if (stock === undefined) return "bg-cream-deep text-cocoa";
  if (stock === 0) return "bg-[#A33327]/10 text-[#A33327]";
  if (stock <= 5) return "bg-amber-100 text-amber-800";
  return "bg-emerald-100 text-emerald-800";
}

function stockLabel(stock: number | undefined) {
  if (stock === undefined) return "Stock —";
  if (stock === 0) return "Out of stock";
  return `Stock: ${stock}`;
}

export default function AdminProductsPage() {
  const showToast = useAdminToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => window.clearTimeout(t);
  }, [query]);

  const load = useCallback(async (q: string) => {
    setLoading(true);
    setForbidden(false);
    setError(null);
    try {
      const d = await apiJson<{ products: Product[] }>(
        `/api/admin/products${q ? `?q=${encodeURIComponent(q)}` : ""}`,
      );
      setProducts(d.products);
    } catch (e) {
      if (e instanceof ApiError && e.isForbidden) setForbidden(true);
      else setError(e instanceof Error ? e.message : "Could not load products.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => void load(debouncedQuery), 0);
    return () => clearTimeout(t);
  }, [debouncedQuery, load]);

  async function handleDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await apiJson(`/api/admin/products/${encodeURIComponent(deleting.id)}`, {
        method: "DELETE",
      });
      showToast(`"${deleting.name}" deleted.`);
      setDeleting(null);
      void load(debouncedQuery);
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Could not delete the product.", "error");
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-muted" />
          <AdminInput
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products by name…"
            aria-label="Search products"
            className="pl-11"
          />
        </div>
        <AdminButton
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
          className="shrink-0"
        >
          <Plus className="h-4 w-4" /> Create Product
        </AdminButton>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : forbidden ? (
        <NotAuthorized onRetry={() => load(debouncedQuery)} />
      ) : error ? (
        <EmptyState
          icon={Package}
          title="Could not load products"
          text={error}
          action={<AdminButton onClick={() => load(debouncedQuery)}>Retry</AdminButton>}
        />
      ) : products.length === 0 ? (
        <EmptyState
          icon={Package}
          title={debouncedQuery ? "No products found" : "No products yet"}
          text={
            debouncedQuery
              ? `Nothing matches "${debouncedQuery}". Try a different name.`
              : "Create your first product — it will appear on the storefront right away."
          }
          action={
            <AdminButton
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4" /> Create Product
            </AdminButton>
          }
        />
      ) : (
        <>
          <p className="text-sm text-muted">
            {products.length} product{products.length === 1 ? "" : "s"}
            {debouncedQuery ? ` matching "${debouncedQuery}"` : ""}
          </p>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
            {products.map((p) => (
              <article
                key={p.id}
                className="group overflow-hidden rounded-3xl bg-white ring-1 ring-line transition hover:shadow-md"
              >
                <div className="relative aspect-square overflow-hidden bg-cream-deep">
                  <img
                    src={p.images[0]}
                    alt={p.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(p);
                      setFormOpen(true);
                    }}
                    className="absolute inset-x-3 bottom-3 flex cursor-pointer items-center justify-center gap-2 rounded-full bg-chocolate/90 py-2 text-[13px] font-semibold text-white opacity-0 shadow-lg backdrop-blur transition group-hover:opacity-100 focus:opacity-100"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Quick edit
                  </button>
                  {p.badge ? (
                    <span className="absolute top-2.5 left-2.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-chocolate shadow-sm">
                      {p.badge}
                    </span>
                  ) : null}
                </div>
                <div className="p-4">
                  <h3 className="truncate text-sm font-semibold text-chocolate" title={p.name}>
                    {p.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-muted capitalize">{p.category}</p>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="font-display text-lg font-semibold text-chocolate">
                      {formatBDT(p.price)}
                    </span>
                    {p.oldPrice ? (
                      <span className="text-xs text-muted line-through">
                        {formatBDT(p.oldPrice)}
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                    {p.colors.length > 0 ? (
                      <span className="flex items-center gap-1">
                        {p.colors.slice(0, 5).map((c) => (
                          <span
                            key={c.name}
                            title={c.name}
                            className="inline-block h-3.5 w-3.5 rounded-full ring-1 ring-line"
                            style={{ backgroundColor: c.hex }}
                          />
                        ))}
                        {p.colors.length > 5 ? `+${p.colors.length - 5}` : null}
                      </span>
                    ) : null}
                    {p.sizes.length > 0 ? (
                      <span className="truncate">{p.sizes.slice(0, 3).join(" · ")}</span>
                    ) : null}
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${stockStyle(p.stock)}`}
                    >
                      {stockLabel(p.stock)}
                    </span>
                    <span className="flex gap-1">
                      <button
                        type="button"
                        aria-label={`Edit ${p.name}`}
                        onClick={() => {
                          setEditing(p);
                          setFormOpen(true);
                        }}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-cocoa transition hover:bg-cream-deep"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${p.name}`}
                        onClick={() => setDeleting(p)}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-muted transition hover:bg-[#A33327]/10 hover:text-[#A33327]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {formOpen ? (
        <ProductForm
          product={editing}
          onClose={() => setFormOpen(false)}
          onSaved={() => {
            showToast(editing ? "Product updated." : "Product created.");
            void load(debouncedQuery);
          }}
        />
      ) : null}

      {deleting ? (
        <ConfirmDialog
          title="Delete product?"
          message={`"${deleting.name}" will be removed from the store and the admin panel. This cannot be undone.`}
          confirmLabel="Delete"
          busy={deleteBusy}
          onCancel={() => setDeleting(null)}
          onConfirm={handleDelete}
        />
      ) : null}
    </div>
  );
}
