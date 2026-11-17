import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Unsplash URLs already carry ?q=80&w=…&auto=format (Unsplash's own
    // CDN resizing), so skipping Next's server-side optimizer loses nothing
    // here — and it avoids this VM's egress-proxy TLS interception, which
    // makes the optimizer's upstream fetch fail with EPROTO. Re-enable
    // optimization on a normal network if desired.
    unoptimized: true,
    dangerouslyAllowLocalIP: true,
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" },
    ],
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
