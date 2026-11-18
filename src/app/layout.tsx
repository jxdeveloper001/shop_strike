import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { StoreProvider } from "@/context/StoreContext";
import { AuthProvider } from "@/context/AuthContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import QuickView from "@/components/QuickView";
import LoginModal from "@/components/LoginModal";
import Toast from "@/components/Toast";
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
    "Premium leather shoes, women's bags, belts, wallets, money bags and accessories. Full-grain leather, handcrafted in Bangladesh. Cash on delivery available.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${playfair.variable} antialiased`}>
        <AuthProvider>
          <StoreProvider>
            <Header />
            <main className="min-h-[60vh]">{children}</main>
            <Footer />
            <QuickView />
            <LoginModal />
            <Toast />
          </StoreProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
