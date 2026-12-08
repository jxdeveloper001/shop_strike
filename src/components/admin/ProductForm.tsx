"use client";

import { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";
import type { Category, Product } from "@/data/products";
import { ApiError, apiJson } from "./api";
import { ImageUpload } from "./ImageUpload";
import {
  AdminButton,
  AdminInput,
  AdminModal,
  AdminSelect,
  AdminTextarea,
  Field,
} from "./ui";

type ColorRow = { name: string; hex: string };

/**
 * Create / edit product form (modal). Sends the FULL product payload —
 * the API replaces fields on PUT, so edit preserves rating, reviews,
 * specs and colorImages from the product being edited.
 */
export function ProductForm({
  product,
  onClose,
  onSaved,
}: {
  product?: Product | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const isEdit = Boolean(product);
  const [name, setName] = useState(product?.name ?? "");
  const [category, setCategory] = useState(product?.category ?? "");
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesFailed, setCategoriesFailed] = useState(false);
  const [gender, setGender] = useState<string>(product?.gender ?? "none");
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [oldPrice, setOldPrice] = useState(
    product?.oldPrice ? String(product.oldPrice) : "",
  );
  const [description, setDescription] = useState(product?.description ?? "");
  const [colors, setColors] = useState<ColorRow[]>(
    product?.colors?.map((c) => ({ name: c.name, hex: c.hex })) ?? [],
  );
  const [sizesText, setSizesText] = useState(product?.sizes?.join(", ") ?? "");
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [stock, setStock] = useState(product?.stock !== undefined ? String(product.stock) : "10");
  const [badge, setBadge] = useState(product?.badge ?? "");
  const [isNew, setIsNew] = useState(product?.isNew ?? false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiJson<{ categories: Category[] }>("/api/admin/categories")
      .then((d) => setCategories(d.categories))
      .catch(() => setCategoriesFailed(true));
  }, []);

  async function save() {
    setError(null);
    if (!name.trim()) return setError("Product name is required.");
    if (!category.trim()) return setError("Category is required.");
    const priceNum = Number(price);
    if (!Number.isFinite(priceNum) || priceNum <= 0)
      return setError("Price must be a number greater than 0.");
    if (images.length === 0)
      return setError("Add at least one product image.");

    const payload = {
      name: name.trim(),
      category: category.trim(),
      gender: gender === "none" ? undefined : gender,
      price: priceNum,
      oldPrice: oldPrice.trim() ? Number(oldPrice) : undefined,
      rating: product?.rating ?? 0,
      reviews: product?.reviews ?? 0,
      badge: badge.trim() || undefined,
      isNew,
      colors: colors.filter((c) => c.name.trim() !== ""),
      colorImages: product?.colorImages ?? {},
      sizes: sizesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      description: description.trim(),
      specs: product?.specs ?? [],
      images,
      stock: Number(stock),
    };

    setSaving(true);
    try {
      if (isEdit && product) {
        await apiJson(`/api/admin/products/${encodeURIComponent(product.id)}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiJson("/api/admin/products", {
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
          : "Could not save the product. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminModal
      title={isEdit ? "Edit product" : "Create product"}
      onClose={onClose}
      wide
      footer={
        <>
          <AdminButton variant="ghost" onClick={onClose} disabled={saving}>
            Cancel
          </AdminButton>
          <AdminButton onClick={save} disabled={saving}>
            {saving ? "Saving…" : "Save Product"}
          </AdminButton>
        </>
      }
    >
      <div className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Product Name" required>
            <AdminInput
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Classic Tan Oxford"
              autoFocus
            />
          </Field>
          <Field label="Category" required>
            {categoriesFailed || categories.length === 0 ? (
              <AdminInput
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. shoes"
              />
            ) : (
              <AdminSelect
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">Select a category…</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </AdminSelect>
            )}
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Price (৳)" required>
            <AdminInput
              type="number"
              min={0}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="0"
            />
          </Field>
          <Field label="Old Price (৳)" hint="Optional — shows a discount">
            <AdminInput
              type="number"
              min={0}
              value={oldPrice}
              onChange={(e) => setOldPrice(e.target.value)}
              placeholder="Leave empty"
            />
          </Field>
          <Field label="Stock" required>
            <AdminInput
              type="number"
              min={0}
              value={stock}
              onChange={(e) => setStock(e.target.value)}
            />
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Gender">
            <AdminSelect value={gender} onChange={(e) => setGender(e.target.value)}>
              <option value="none">No gender / unisex</option>
              <option value="men">Men</option>
              <option value="women">Women</option>
              <option value="unisex">Unisex</option>
            </AdminSelect>
          </Field>
          <Field label="Badge" hint="Optional — e.g. Best Seller">
            <AdminInput
              value={badge}
              onChange={(e) => setBadge(e.target.value)}
              placeholder="Best Seller"
            />
          </Field>
        </div>

        <Field label="Description">
          <AdminTextarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="A short description for the product page…"
          />
        </Field>

        <Field
          label="Product Images"
          hint="First image is the main photo. Drag files in or click to browse."
          required
        >
          <ImageUpload folder="products" value={images} onChange={setImages} multiple />
        </Field>

        <div>
          <span className="mb-1.5 block text-[13px] font-semibold text-chocolate">
            Colors
          </span>
          <div className="space-y-2">
            {colors.map((c, i) => (
              <div key={i} className="flex items-center gap-2">
                <AdminInput
                  value={c.name}
                  onChange={(e) => {
                    const next = [...colors];
                    next[i] = { ...next[i], name: e.target.value };
                    setColors(next);
                  }}
                  placeholder="Color name"
                />
                <input
                  type="color"
                  value={/^#[0-9a-fA-F]{6}$/.test(c.hex) ? c.hex : "#3b2314"}
                  onChange={(e) => {
                    const next = [...colors];
                    next[i] = { ...next[i], hex: e.target.value };
                    setColors(next);
                  }}
                  aria-label={`Color picker for ${c.name || "color"}`}
                  className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-line bg-white p-1"
                />
                <AdminInput
                  value={c.hex}
                  onChange={(e) => {
                    const next = [...colors];
                    next[i] = { ...next[i], hex: e.target.value };
                    setColors(next);
                  }}
                  placeholder="#3b2314"
                  className="w-28"
                />
                <button
                  type="button"
                  onClick={() => setColors(colors.filter((_, idx) => idx !== i))}
                  aria-label="Remove color"
                  className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted transition hover:bg-cream-deep hover:text-[#A33327]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setColors([...colors, { name: "", hex: "#3b2314" }])}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-semibold text-cocoa ring-1 ring-line transition hover:bg-cream-deep"
            >
              <Plus className="h-4 w-4" /> Add color
            </button>
          </div>
        </div>

        <Field label="Sizes" hint="Comma-separated — e.g. EU 40, EU 41, EU 42">
          <AdminInput
            value={sizesText}
            onChange={(e) => setSizesText(e.target.value)}
            placeholder="EU 40, EU 41, EU 42"
          />
        </Field>

        <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-chocolate">
          <input
            type="checkbox"
            checked={isNew}
            onChange={(e) => setIsNew(e.target.checked)}
            className="h-4 w-4 cursor-pointer accent-[#3b2314]"
          />
          New arrival — show in Fresh Collection
        </label>

        {error ? (
          <p className="rounded-xl bg-[#A33327]/8 px-3.5 py-2.5 text-[13px] font-medium text-[#A33327]">
            {error}
          </p>
        ) : null}
      </div>
    </AdminModal>
  );
}
