"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronDown, ChevronUp, Image as ImageIcon, Pencil, Plus, Trash2 } from "lucide-react";
import { ApiError, apiJson, type BannerItem } from "@/components/admin/api";
import { BannerForm } from "@/components/admin/BannerForm";
import {
  AdminButton,
  ConfirmDialog,
  EmptyState,
  NotAuthorized,
  useAdminToast,
} from "@/components/admin/ui";

export default function AdminBannersPage() {
  const showToast = useAdminToast();
  const [banners, setBanners] = useState<BannerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<BannerItem | null>(null);
  const [deleting, setDeleting] = useState<BannerItem | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [movingId, setMovingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setForbidden(false);
    setError(null);
    try {
      const d = await apiJson<{ banners: BannerItem[] }>("/api/admin/banners");
      setBanners([...d.banners].sort((a, b) => a.sort_order - b.sort_order));
    } catch (e) {
      if (e instanceof ApiError && e.isForbidden) setForbidden(true);
      else setError(e instanceof Error ? e.message : "Could not load banners.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => void load(), 0);
    return () => clearTimeout(t);
  }, [load]);

  async function handleDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await apiJson(`/api/admin/banners/${encodeURIComponent(deleting.id)}`, {
        method: "DELETE",
      });
      showToast("Banner deleted.");
      setDeleting(null);
      void load();
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Could not delete the banner.", "error");
    } finally {
      setDeleteBusy(false);
    }
  }

  /** Swap the sort order of two adjacent banners via two PUTs. */
  async function move(banner: BannerItem, dir: -1 | 1) {
    const idx = banners.findIndex((b) => b.id === banner.id);
    const other = banners[idx + dir];
    if (!other || movingId) return;
    setMovingId(banner.id);
    try {
      await apiJson(`/api/admin/banners/${encodeURIComponent(banner.id)}`, {
        method: "PUT",
        body: JSON.stringify({ sort_order: other.sort_order }),
      });
      await apiJson(`/api/admin/banners/${encodeURIComponent(other.id)}`, {
        method: "PUT",
        body: JSON.stringify({ sort_order: banner.sort_order }),
      });
      void load();
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Could not reorder banners.", "error");
    } finally {
      setMovingId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted">
          The homepage slider shows these in order, first to last.
        </p>
        <AdminButton
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
          className="shrink-0"
        >
          <Plus className="h-4 w-4" /> Create Banner
        </AdminButton>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-[16/9] animate-pulse rounded-3xl bg-white ring-1 ring-line" />
          ))}
        </div>
      ) : forbidden ? (
        <NotAuthorized onRetry={load} />
      ) : error ? (
        <EmptyState
          icon={ImageIcon}
          title="Could not load banners"
          text={error}
          action={<AdminButton onClick={load}>Retry</AdminButton>}
        />
      ) : banners.length === 0 ? (
        <EmptyState
          icon={ImageIcon}
          title="No banners yet"
          text="Upload your first hero banner — it will appear in the homepage slider."
          action={
            <AdminButton
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4" /> Create Banner
            </AdminButton>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {banners.map((b, i) => (
            <article
              key={b.id}
              className="group overflow-hidden rounded-3xl bg-white ring-1 ring-line transition hover:shadow-md"
            >
              <div className="relative aspect-[16/9] overflow-hidden bg-cream-deep">
                <img
                  src={b.image}
                  alt={`Banner ${i + 1}`}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <span className="absolute top-2.5 left-2.5 rounded-full bg-chocolate/90 px-2.5 py-1 text-[11px] font-bold text-white">
                  Banner {i + 1}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 p-3.5">
                <span className="flex gap-1">
                  <button
                    type="button"
                    aria-label="Move banner up"
                    disabled={i === 0 || movingId === b.id}
                    onClick={() => void move(b, -1)}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-cocoa transition hover:bg-cream-deep disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ChevronUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Move banner down"
                    disabled={i === banners.length - 1 || movingId === b.id}
                    onClick={() => void move(b, 1)}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-cocoa transition hover:bg-cream-deep disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ChevronDown className="h-4 w-4" />
                  </button>
                </span>
                <span className="flex gap-1">
                  <button
                    type="button"
                    aria-label="Edit banner"
                    onClick={() => {
                      setEditing(b);
                      setFormOpen(true);
                    }}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-cocoa transition hover:bg-cream-deep"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Delete banner"
                    onClick={() => setDeleting(b)}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-muted transition hover:bg-[#A33327]/10 hover:text-[#A33327]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      {formOpen ? (
        <BannerForm
          banner={editing}
          onClose={() => setFormOpen(false)}
          onSaved={() => {
            showToast(editing ? "Banner updated." : "Banner created.");
            void load();
          }}
        />
      ) : null}

      {deleting ? (
        <ConfirmDialog
          title="Delete banner?"
          message="This banner will be removed from the homepage slider. This cannot be undone."
          confirmLabel="Delete"
          busy={deleteBusy}
          onCancel={() => setDeleting(null)}
          onConfirm={handleDelete}
        />
      ) : null}
    </div>
  );
}
