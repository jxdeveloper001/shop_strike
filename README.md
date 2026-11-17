# Shop Strike — Premium Leather E-Commerce (Frontend)

A complete, responsive, frontend-only e-commerce storefront for **Shop Strike**, a
premium leather brand (shoes, women's bags, belts, wallets, money bags, accessories).
Built with the ASTERA reference layout in mind: clean white header, big image-only
hero, round category circles, promo cards, Best Sellers grid, trust strip, dark
banner — adapted to a warm off-white / wood-brown / chocolate / gold leather palette.

## Stack

- Next.js 16.4.6 (App Router, Turbopack, `cacheComponents` + partial prefetching)
- React 19, TypeScript (strict)
- Tailwind CSS v4 (`@theme` tokens in `src/app/globals.css`)
- Framer Motion (Quick View modal, checkout modal, toasts, reveals)
- @iconify/react (Solar icons) + lucide-react
- Fonts: Playfair Display (display) + Inter (body) via `next/font/google`
- **No MUI** — deliberately left out: Tailwind + Framer Motion covers the whole UI
  at a fraction of the bundle weight; the brief's MUI line was a suggestion, not a
  requirement.

## Routes

| Route | Page |
|---|---|
| `/` | Home — image-only hero slider, categories, promo cards, Featured / Best Sellers / New Arrivals, trust strip, dark banner |
| `/shop` | All products — live search (`?q=`), category chips (`?cat=`), sale filter (`?sale=1`), sort (featured / price / rating / newest) |
| `/category/[slug]` | Category listing (shoes, bags, belts, wallets, money-bags, accessories) |
| `/product/[id]` | Gallery, colours, sizes, qty, Add to Cart, Buy Now, wishlist, specs, related products |
| `/cart` | Line items, qty steppers, remove, subtotal / delivery / total, COD checkout modal with order number |
| `/wishlist` | Saved products, remove, Add to Cart, empty state |
| `/login` | Continue with Google (integration-ready) + email |
| `/account` | Guest account view |
| `*` | Custom 404 (`not-found.tsx`) |

## Features

- **Hero slider — image only, no text/buttons/overlays.** Seamless infinite
  right-to-left loop (5 banners duplicated, CSS `translateX(0 → -50%)`, 36s linear),
  pauses on hover.
- **Live search** in the header (name / category / keyword, max 6 results with
  thumbnails, empty state, Enter → `/shop?q=…`).
- **Cart + wishlist** in React context (`src/context/StoreContext.tsx`), persisted
  to `localStorage` (`shop-strike-cart`, `shop-strike-wishlist`), with toast feedback.
- **Quick View** modal from any product card (colours, sizes, qty, Add to Cart).
- **Header icons in order:** cart (badge) → wishlist heart (badge) → profile.
- **Footer** includes "Developed by [JNX](https://jnx-dev.vercel.app/)" (new tab).
- Prices in BDT (৳), free delivery over ৳3,000, otherwise ৳80.
- 24 products (4 per category) + 6 categories + 5 hero banners, all real Unsplash
  photography. Every Unsplash ID used was verified to return HTTP 200 **and** was
  visually checked for correct content — several IDs from the original suggestion
  list showed the wrong subject (shirts, beach chairs, pink trousers, jackets) and
  were replaced; belts and wallets reuse one verified photo each with different
  crops, and two accessory products were renamed to match verified imagery
  (Slim Card Holder, Mini Leather Satchel).

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build (40 static pages)
npm start        # production server
```

## Intentionally frontend-only (next phase)

- **Google login is NOT functional.** The login page shows a loading state, then an
  honest inline notice that OAuth credentials will be added later. No fake session
  is created.
- **Checkout is a frontend demo** — it validates name/phone/address and shows an
  order number (`SS-XXXXX`), but no order is sent anywhere and no payment is taken.
- No database, no backend APIs, no real credentials anywhere. The component/data
  split (`src/data/products.ts`, `src/context/StoreContext.tsx`) is designed so a
  Prisma/MySQL + Google OAuth backend can be wired in later without rebuilding the UI.

## Environment notes

- `next.config.ts` sets `images.unoptimized: true`: Unsplash URLs already carry
  `?q=80&w=…&auto=format` (Unsplash's own CDN resizing), and this VM's egress
  proxy breaks Next's server-side image optimizer (upstream fetch fails — first a
  private-IP SSRF refusal, then an EPROTO TLS error). On a normal network /
  Vercel, optimization can be re-enabled by removing that one flag.
- Next.js 16 `cacheComponents` note: dynamic routes use `generateStaticParams`
  (6 categories, 24 products) and the shop page wraps `useSearchParams` in
  `<Suspense>`; the footer year renders via a client component (no `new Date()`
  during prerender).
