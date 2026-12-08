"use client";

import { useState } from "react";
import type { Category } from "@/data/products";
import { ApiError, apiJson } from "./api";
import { ImageUpload } from "./ImageUpload";
import { AdminButton, AdminInput, AdminModal, Field } from "./ui";

/** Create / edit category form (modal). The slug is generated from the name and is immutable. */
export function CategoryForm({
  category,
  onClose,
  onSaved,
}: {
  category?: Category | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const isEdit = Boolean(category);
  const [name, setName] = useState(category?.name ?? "");
  const [tagline, setTagline] = useState(category?.tagline ?? "");
  const [images, setImages] = useState<string[]>(category?.image ? [category.image] : []);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function save() {
    setError(null);
    if (!name.trim()) return setError("Category name is required.");
    if (images.length === 0) return setError("Add a category image.");
    const payload = { name: name.trim(), tagline: tagline.trim(), image: images[0] };
    setSaving(true);
    try {
      if (isEdit && category) {
        await apiJson(`/api/admin/categories/${encodeURIComponent(category.slug)}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiJson("/api/admin/categories", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      onSaved();
      onClose();
    } catch (e) {
      setError(
        e instanceof ApiError
          ? e.message
          : "Could not save the category. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminModal
      title={isEdit ? "Edit category" : "Create category"}
      onClose={onClose}
      footer={
        <>
          <AdminButton variant="ghost" onClick={onClose} disabled={saving}>
            Cancel
          </AdminButton>
          <AdminButton onClick={save} disabled={saving}>
            {saving ? "Saving…" : "Save Category"}
          </AdminButton>
        </>
      }
    >
      <div className="space-y-5">
        <Field label="Category Name" required>
          <AdminInput
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. SHOES"
            autoFocus
          />
        </Field>
        {isEdit && category ? (
          <p className="text-xs text-muted">
            URL slug: <span className="font-mono font-semibold text-chocolate">/{category.slug}</span>{" "}
            (the slug never changes)
          </p>
        ) : null}
        <Field label="Tagline" hint="Short line shown under the category name">
          <AdminInput
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            placeholder="e.g. Hand-finished footwear"
          />
        </Field>
        <Field label="Category Image" required hint="Shown on the homepage category tile.">
          <ImageUpload folder="categories" value={images} onChange={setImages} />
        </Field>
        {error ? (
          <p className="rounded-xl bg-[#A33327]/8 px-3.5 py-2.5 text-[13px] font-medium text-[#A33327]">
            {error}
          </p>
        ) : null}
      </div>
    </AdminModal>
  );
}
