"use client";

import { useCallback, useEffect, useState } from "react";
import { LayoutGrid, Pencil, Plus, Search, Trash2 } from "lucide-react";
import type { Category, Product } from "@/data/products";
import { ApiError, apiJson } from "@/components/admin/api";
import { CategoryForm } from "@/components/admin/CategoryForm";
import {
  AdminButton,
  AdminInput,
  ConfirmDialog,
  EmptyState,
  NotAuthorized,
  SkeletonCard,
  useAdminToast,
} from "@/components/admin/ui";

export default function AdminCategoriesPage() {
  const showToast = useAdminToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);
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
      const [cats, prods] = await Promise.all([
        apiJson<{ categories: Category[] }>(
          `/api/admin/categories${q ? `?q=${encodeURIComponent(q)}` : ""}`,
        ),
        apiJson<{ products: Product[] }>("/api/admin/products"),
      ]);
      setCategories(cats.categories);
      const byCat: Record<string, number> = {};
      for (const p of prods.products) byCat[p.category] = (byCat[p.category] ?? 0) + 1;
      setCounts(byCat);
    } catch (e) {
      if (e instanceof ApiError && e.isForbidden) setForbidden(true);
      else setError(e instanceof Error ? e.message : "Could not load categories.");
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
      await apiJson(`/api/admin/categories/${encodeURIComponent(deleting.slug)}`, {
        method: "DELETE",
      });
      showToast(`"${deleting.name}" deleted.`);
      setDeleting(null);
      void load(debouncedQuery);
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Could not delete the category.", "error");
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
            placeholder="Search categories by name…"
            aria-label="Search categories"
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
          <Plus className="h-4 w-4" /> Create Category
        </AdminButton>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} className="[&>div:first-child]:aspect-[4/3]" />
          ))}
        </div>
      ) : forbidden ? (
        <NotAuthorized onRetry={() => load(debouncedQuery)} />
      ) : error ? (
        <EmptyState
          icon={LayoutGrid}
          title="Could not load categories"
          text={error}
          action={<AdminButton onClick={() => load(debouncedQuery)}>Retry</AdminButton>}
        />
      ) : categories.length === 0 ? (
        <EmptyState
          icon={LayoutGrid}
          title={debouncedQuery ? "No categories found" : "No categories yet"}
          text={
            debouncedQuery
              ? `Nothing matches "${debouncedQuery}". Try a different name.`
              : "Create your first category — it will appear on the homepage and in the shop."
          }
          action={
            <AdminButton
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4" /> Create Category
            </AdminButton>
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {categories.map((c) => {
            const n = counts[c.slug] ?? 0;
            return (
              <article
                key={c.slug}
                className="group overflow-hidden rounded-3xl bg-white ring-1 ring-line transition hover:shadow-md"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-cream-deep">
                  <img
                    src={c.image}
                    alt={c.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-4">
                  <h3 className="text-sm font-semibold text-chocolate">{c.name}</h3>
                  <p className="mt-0.5 truncate text-xs text-muted">{c.tagline}</p>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-cream-deep px-2.5 py-1 text-[11px] font-semibold text-cocoa">
                      {n} product{n === 1 ? "" : "s"}
                    </span>
                    <span className="flex gap-1">
                      <button
                        type="button"
                        aria-label={`Edit ${c.name}`}
                        onClick={() => {
                          setEditing(c);
                          setFormOpen(true);
                        }}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-cocoa transition hover:bg-cream-deep"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${c.name}`}
                        onClick={() => setDeleting(c)}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-muted transition hover:bg-[#A33327]/10 hover:text-[#A33327]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {formOpen ? (
        <CategoryForm
          category={editing}
          onClose={() => setFormOpen(false)}
          onSaved={() => {
            showToast(editing ? "Category updated." : "Category created.");
            void load(debouncedQuery);
          }}
        />
      ) : null}

      {deleting ? (
        <ConfirmDialog
          title="Delete category?"
          message={`"${deleting.name}" will be removed. If products still use this category, the delete will be refused — move those products first.`}
          confirmLabel="Delete"
          busy={deleteBusy}
          onCancel={() => setDeleting(null)}
          onConfirm={handleDelete}
        />
      ) : null}
    </div>
  );
}
