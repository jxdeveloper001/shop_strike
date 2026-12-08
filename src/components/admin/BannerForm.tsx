"use client";

import { useState } from "react";
import type { BannerItem } from "./api";
import { ApiError, apiJson } from "./api";
import { ImageUpload } from "./ImageUpload";
import { AdminButton, AdminModal, Field } from "./ui";

/** Create / edit banner form (modal). A banner is just an image + its order. */
export function BannerForm({
  banner,
  onClose,
  onSaved,
}: {
  banner?: BannerItem | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const isEdit = Boolean(banner);
  const [images, setImages] = useState<string[]>(banner?.image ? [banner.image] : []);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function save() {
    setError(null);
    if (images.length === 0) return setError("Add a banner image.");
    setSaving(true);
    try {
      if (isEdit && banner) {
        await apiJson(`/api/admin/banners/${encodeURIComponent(banner.id)}`, {
          method: "PUT",
          body: JSON.stringify({ image: images[0] }),
        });
      } else {
        await apiJson("/api/admin/banners", {
          method: "POST",
          body: JSON.stringify({ image: images[0] }),
        });
      }
      onSaved();
      onClose();
    } catch (e) {
      setError(
        e instanceof ApiError
          ? e.message
          : "Could not save the banner. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminModal
      title={isEdit ? "Edit banner" : "Create banner"}
      onClose={onClose}
      footer={
        <>
          <AdminButton variant="ghost" onClick={onClose} disabled={saving}>
            Cancel
          </AdminButton>
          <AdminButton onClick={save} disabled={saving}>
            {saving ? "Saving…" : "Save Banner"}
          </AdminButton>
        </>
      }
    >
      <div className="space-y-5">
        <Field
          label="Banner Image"
          required
          hint="Wide hero image — the homepage slider shows it full-width."
        >
          <ImageUpload folder="banners" value={images} onChange={setImages} />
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
