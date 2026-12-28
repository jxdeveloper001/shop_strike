import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Image optimization ON (2026-12-24 perf round): product/hero/category
    // photos are served resized to the `sizes` each component declares
    // instead of the full-size originals (hero 2048px, cards up to
    // 1600px) every visitor used to download. On Vercel the optimizer
    // fetches upstream normally. NOTE for local VM testing only: this
    // VM's egress proxy MITMs TLS, so the optimizer's upstream fetch of
    // REMOTE images (Unsplash / Supabase storage) can fail locally with
    // EPROTO while local /public images optimize fine — that is a
    // VM-network artifact, not a production problem.
    unoptimized: false,
    // 2026-12-28 load fix: AVIF first (smaller than WebP on slow
    // mobile links), and keep optimized variants cached a year —
    // source photos never change in place.
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 31536000,
    // Unsplash-hosted photos bypass the optimizer and use Unsplash's
    // own CDN resizing via src/components/SmartImage.tsx (see that
    // file for why, incl. the VM proxy EPROTO evidence). Local and
    // Supabase-storage images use this optimizer.
    // Nothing displays wider than the 1400px hero card; drop the
    // 2048/3840 candidates so srcSets never offer oversized files.
    deviceSizes: [640, 750, 828, 1080, 1200, 1600, 1920],
    dangerouslyAllowLocalIP: true,
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" },
      // Admin-uploaded images (Supabase storage public URLs, see
      // /api/admin/upload). Without this host the optimizer would
      // reject every admin-uploaded image with a 400.
      {
        protocol: "https",
        hostname: "syjgzrljjntidlfndc.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  // Static photography in /public never changes in place (a new photo
  // gets a new filename), so let browsers/CDN keep it for a year
  // instead of revalidating 40+ images on every repeat visit
  // (previously max-age=0, must-revalidate). The logo is the one file
  // that could be swapped under the same name — if it ever is, rename
  // it (e.g. logo-v2.png) or returning visitors keep the old one.
  async headers() {
    const immutable = [
      {
        key: "Cache-Control",
        value: "public, max-age=31536000, immutable",
      },
    ];
    return [
      { source: "/hero/:path*", headers: immutable },
      { source: "/shoes/:path*", headers: immutable },
      { source: "/wallets/:path*", headers: immutable },
      { source: "/belts/:path*", headers: immutable },
      { source: "/logo.png", headers: immutable },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
