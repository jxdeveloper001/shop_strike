"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Star, X } from "lucide-react";

/**
 * Drag-and-drop / click-to-browse image uploader. Uploads each file to
 * POST /api/admin/upload and returns the resulting URLs via onChange.
 * `value` is the current list of image URLs (the parent owns it).
 */
export function ImageUpload({
  folder,
  value,
  onChange,
  multiple = false,
  label,
}: {
  folder: "products" | "categories" | "banners" | "logos";
  value: string[];
  onChange: (urls: string[]) => void;
  multiple?: boolean;
  label?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(0);
  const [error, setError] = useState<string | null>(null);

  async function uploadFiles(files: FileList | File[]) {
    const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (list.length === 0) {
      setError("Please choose an image file (jpg, png, webp, gif or avif).");
      return;
    }
    setError(null);
    setUploading((n) => n + list.length);
    const uploaded: string[] = [];
    try {
      for (const file of list) {
        const form = new FormData();
        form.append("file", file);
        form.append("folder", folder);
        const res = await fetch("/api/admin/upload", { method: "POST", body: form });
        const body = (await res.json().catch(() => ({}))) as Record<string, unknown>;
        if (!res.ok) {
          throw new Error(
            (typeof body.message === "string" && body.message) ||
              `Upload failed (${res.status}).`,
          );
        }
        uploaded.push(body.url as string);
      }
      onChange(multiple ? [...value, ...uploaded] : uploaded.slice(0, 1));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setUploading((n) => Math.max(0, n - list.length));
    }
  }

  function removeAt(i: number) {
    onChange(value.filter((_, idx) => idx !== i));
  }

  function makeMain(i: number) {
    if (i === 0) return;
    const next = [...value];
    const [img] = next.splice(i, 1);
    next.unshift(img);
    onChange(next);
  }

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        aria-label={label ?? "Upload images"}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (e.dataTransfer.files.length > 0) void uploadFiles(e.dataTransfer.files);
        }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-7 text-center transition ${
          dragging
            ? "border-tan bg-cream-deep"
            : "border-line bg-cream hover:border-tan hover:bg-cream-deep/60"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple={multiple}
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) void uploadFiles(e.target.files);
            e.target.value = "";
          }}
        />
        {uploading > 0 ? (
          <Loader2 className="h-7 w-7 animate-spin text-cocoa" />
        ) : (
          <ImagePlus className="h-7 w-7 text-cocoa" />
        )}
        <p className="mt-2 text-sm font-semibold text-chocolate">
          {uploading > 0
            ? `Uploading ${uploading} image${uploading > 1 ? "s" : ""}…`
            : "Drag images here, or click to browse"}
        </p>
        <p className="mt-0.5 text-xs text-muted">
          JPG, PNG, WebP, GIF or AVIF — max 5MB each
          {multiple ? " — you can add several" : ""}
        </p>
      </div>

      {error ? (
        <p className="mt-2 text-[13px] font-medium text-[#A33327]">{error}</p>
      ) : null}

      {value.length > 0 ? (
        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {value.map((url, i) => (
            <div
              key={`${url}-${i}`}
              className="group relative aspect-square overflow-hidden rounded-xl bg-cream-deep ring-1 ring-line"
            >
              {/* Plain <img>: admin previews only, no optimizer config needed. */}
              <img
                src={url}
                alt={`Uploaded image ${i + 1}`}
                className="h-full w-full object-cover"
              />
              {i === 0 && multiple ? (
                <span className="absolute top-1.5 left-1.5 inline-flex items-center gap-1 rounded-full bg-chocolate px-2 py-0.5 text-[10px] font-bold text-white">
                  <Star className="h-3 w-3 fill-current" /> Main
                </span>
              ) : null}
              <div className="absolute inset-x-1.5 bottom-1.5 flex gap-1 opacity-0 transition group-hover:opacity-100">
                {multiple && i !== 0 ? (
                  <button
                    type="button"
                    onClick={() => makeMain(i)}
                    className="flex-1 cursor-pointer rounded-full bg-white/95 py-1 text-[11px] font-semibold text-chocolate shadow"
                  >
                    Set main
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => removeAt(i)}
                  aria-label="Remove image"
                  className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-white/95 text-[#A33327] shadow"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
