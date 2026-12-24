import Image, { type ImageProps } from "next/image";

/**
 * next/image with one twist (2026-12-24 perf round): Unsplash-hosted
 * photos are served by Unsplash's own CDN at a right-sized width
 * (`unoptimized` + rewritten `w` param) instead of through the Next
 * optimizer. Reasons: Unsplash already resizes on its CDN for free,
 * and this VM's egress proxy MITMs TLS so the optimizer's server-side
 * upstream fetch fails locally with EPROTO (verified 2026-12-24:
 * optimizer URL for an Unsplash image → 500; same image direct → 200,
 * 20 KB at w=384). A custom next/image loader was tried first, but
 * Next disables its /_next/image endpoint entirely under a custom
 * loader, which broke local photography — hence this wrapper.
 *
 * Everything else — local /public photography and admin-uploaded
 * Supabase-storage images — goes through the Next optimizer with the
 * component's `sizes`, exactly as plain next/image would.
 *
 * `cdnWidth` = the Unsplash CDN width to request (display size × ~2
 * for retina). Ignored for non-Unsplash sources.
 */
export default function SmartImage({
  src,
  alt,
  cdnWidth = 640,
  unoptimized,
  ...props
}: ImageProps & { cdnWidth?: number }) {
  const srcStr = typeof src === "string" ? src : "";
  const isUnsplash = srcStr.includes("images.unsplash.com");
  let finalSrc = src;
  if (isUnsplash) {
    const url = new URL(srcStr);
    url.searchParams.set("w", String(cdnWidth));
    url.searchParams.set("q", "75");
    url.searchParams.set("auto", "format");
    url.searchParams.set("fit", "crop");
    finalSrc = url.toString();
  }
  return (
    <Image
      src={finalSrc}
      alt={alt}
      unoptimized={isUnsplash || unoptimized}
      {...props}
    />
  );
}
