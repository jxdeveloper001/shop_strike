import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Cormorant_Garamond, Inter, Playfair_Display } from "next/font/google";
import { StoreProvider } from "@/context/StoreContext";
import { AuthProvider } from "@/context/AuthContext";
import { CatalogProvider } from "@/context/CatalogContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import LoginModalMount from "@/components/LoginModalMount";
import Toast from "@/components/Toast";
import { getCatalog } from "@/lib/catalog-server";
import { themeCssVars } from "@/lib/catalog-types";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
  // Headings only — do not compete with the hero/Inter for preload
  // bandwidth (2026-12-24 perf round). Still used (font-display).
  preload: false,
});

// Benguiat-style section headings. The real Benguiat BK BT is a
// commercial font with no file/license in this project, so this is the
// closest legitimate Google serif: Cormorant Garamond (high contrast,
// refined terminals). Loaded only at heading weights, latin subset.
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "Shop Strike — Premium Leather Goods",
  description:
    "Premium leather shoes, wallets, watches, belts and bags. Full-grain leather, handcrafted in Bangladesh. Cash on delivery available.",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // DB catalog (products, categories, banners, settings) with the static
  // catalog as fallback. The theme variables are set on <html> so the
  // admin's theme applies with no flash and no component changes.
  // Cached catalog ("use cache", tag "catalog"); admin mutations
  // revalidate it, so edits appear on the next request.
  const catalog = await getCatalog();
  const themeStyle = themeCssVars(catalog.settings.theme) as CSSProperties;
  // Font variables live on <html> (not <body>) so the @theme
  // --font-display / --font-heading tokens, which are defined at
  // :root and reference these variables, actually resolve.
  return (
    <html
        lang="en"
        style={themeStyle}
      className={`${inter.variable} ${playfair.variable} ${cormorant.variable}`}
    >
      <head>
        {/* Product photos come from Unsplash's CDN — warm the
            connection early so first images don't pay DNS+TLS. */}
        <link rel="preconnect" href="https://images.unsplash.com" />
      </head>
      <body className="antialiased">
        <CatalogProvider initial={catalog}>
          <AuthProvider>
            <StoreProvider>
              <Header />
              <main className="min-h-[60vh]">{children}</main>
              <Footer />
              <MobileBottomNav />
              <LoginModalMount />
              <Toast />
            </StoreProvider>
          </AuthProvider>
        </CatalogProvider>
      </body>
    </html>
  );
}
