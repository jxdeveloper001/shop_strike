// Shared catalog + customization types. Client-safe (no server imports).
// The storefront reads these from the DB catalog (via /api/catalog and
// the server catalog loader); the static products.ts data is the fallback
// when the DB is unavailable, so the site never breaks.
import type { Category, Product } from "@/data/products";

export type ThemeColors = {
  primary: string;
  secondary: string;
  background: string;
  surface: string;
  text: string;
  secondaryText: string;
  border: string;
  button: string;
  buttonText: string;
  buttonHover: string;
};

export type HeaderSettings = {
  navLinks: { label: string; href: string; enabled: boolean }[];
  icons: { id: "search" | "cart" | "profile"; enabled: boolean }[];
};

export type FooterSettings = {
  tagline: string;
  sections: { brand: boolean; quickLinks: boolean; contact: boolean };
  quickLinks: { label: string; href: string }[];
  contactEmail: string;
  contactLocation: string;
  socials: { facebook: boolean; instagram: boolean };
};

export type SiteSettings = {
  theme: ThemeColors;
  logo: { url: string | null };
  header: HeaderSettings;
  footer: FooterSettings;
};

export type CatalogData = {
  products: Product[];
  categories: Category[];
  /** Hero banner image URLs, in display order. */
  banners: string[];
  settings: SiteSettings;
};

/** The live values the site ships with — also the seed in migration 0002. */
export const DEFAULT_SETTINGS: SiteSettings = {
  theme: {
    primary: "#3b2314",
    secondary: "#5c3a21",
    background: "#faf7f2",
    surface: "#fffdf9",
    text: "#1c1917",
    secondaryText: "#78716c",
    border: "#e7dfd3",
    button: "#3b2314",
    buttonText: "#faf7f2",
    buttonHover: "#4a2e1b",
  },
  logo: { url: null },
  header: {
    navLinks: [
      { label: "Shop All", href: "/shop", enabled: true },
      { label: "Offer", href: "/shop?sale=1", enabled: true },
      { label: "Mens", href: "/shop?gender=mens", enabled: true },
      { label: "Womens", href: "/shop?gender=womens", enabled: true },
      { label: "Fresh Collection", href: "/category/fresh-collection", enabled: true },
    ],
    icons: [
      { id: "search", enabled: true },
      { id: "cart", enabled: true },
      { id: "profile", enabled: true },
    ],
  },
  footer: {
    tagline: "Premium leather goods, handcrafted in Bangladesh.",
    sections: { brand: true, quickLinks: true, contact: true },
    quickLinks: [
      { label: "Shop All", href: "/shop" },
      { label: "Wishlist", href: "/wishlist" },
      { label: "My Account", href: "/account" },
    ],
    contactEmail: "hello@shopstrike.com.bd",
    contactLocation: "Dhaka, Bangladesh",
    socials: { facebook: true, instagram: true },
  },
};

/**
 * Map a theme to the CSS variables the layout sets on <html>.
 * The site's Tailwind @theme tokens (globals.css) become CSS variables,
 * so overriding them here re-themes the whole site without touching any
 * component's classes. Buttons get their OWN variables (wired into the
 * primary CTA buttons during the storefront wiring) so the button color
 * is independent of the primary brand color. Defaults equal the live
 * values, so an unchanged theme renders pixel-identical.
 */
export function themeCssVars(theme: ThemeColors): Record<string, string> {
  return {
    "--color-chocolate": theme.primary,
    "--color-cocoa": theme.secondary,
    "--color-cream": theme.background,
    "--color-cream-deep": theme.background,
    "--color-cream-card": theme.surface,
    "--color-ink": theme.text,
    "--color-muted": theme.secondaryText,
    "--color-line": theme.border,
    "--color-button-bg": theme.button,
    "--color-button-text": theme.buttonText,
    "--color-button-hover": theme.buttonHover,
  };
}
