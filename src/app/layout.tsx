import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Inter, Playfair_Display } from "next/font/google";
import { StoreProvider } from "@/context/StoreContext";
import { AuthProvider } from "@/context/AuthContext";
import { CatalogProvider } from "@/context/CatalogContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import LoginModal from "@/components/LoginModal";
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
  return (
    <html lang="en" style={themeStyle}>
      <body className={`${inter.variable} ${playfair.variable} antialiased`}>
        <CatalogProvider initial={catalog}>
          <AuthProvider>
            <StoreProvider>
              <Header />
              <main className="min-h-[60vh]">{children}</main>
              <Footer />
              <MobileBottomNav />
              <LoginModal />
              <Toast />
            </StoreProvider>
          </AuthProvider>
        </CatalogProvider>
      </body>
    </html>
  );
}
