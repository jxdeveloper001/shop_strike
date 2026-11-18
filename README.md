# Shop Strike — Premium Leather E-Commerce (Frontend)

- **GitHub:** https://github.com/jxdeveloper001/shop_strike (private, `main`, commit `3af7caf`)
- **Live:** not yet deployed — Vercel deploy blocked 2026-11-18 (Vercel connection lost access to the JNX team scope `jnx5`, 403 on all calls; needs disconnect + reconnect of the Vercel connector, then create project `shop-strike` linked to this repo).

A complete, responsive, frontend-only e-commerce storefront for **Shop Strike**, a
premium leather brand (shoes, wallets, watches, belts, bags, fresh collection).
Built with the ASTERA reference layout in mind: clean white header, big image-only
hero, round category circles, promo cards, Best Sellers grid, dark
banner — adapted to a warm off-white / wood-brown / chocolate / gold leather palette.

## Revisions — 18 Nov 2026 (round 3)
- Hero is now a TRUE seamless infinite loop (clone technique): the track renders
  [clone-of-last, ...slides, clone-of-first] and instantly resets on clones, so
  it keeps sliding right-to-left forever with no visible jump-back. Hovering the
  LEFT half fades in the left arrow, hovering the RIGHT half fades in the right
  arrow — each side independently. Dots, swipe, pause-on-hover as before.
- Categories renamed + reordered: SHOES, WALLETS, WATCH, BELTS, BAGS, FRESH
  COLLECTION (same circle design). Old `money-bags` / `accessories` retired;
  their products were reassigned (money bags → bags, coin pouch / travel
  organiser / card holder → wallets, backpack + satchel → bags, watch strap → watch).
- SHOES now use the user's 10 real photos (`public/shoes/*.jpg`, 10 products:
  tan/black cap-toe oxfords, tan brogue oxford, tan work boots, black sandals,
  two-tone penny loafers, bow detail loafers, brown + burgundy horsebit loafers,
  white pointed flats). No Unsplash shoe photos anymore.
- WATCH is a new category with 4 products — **PLACEHOLDER PHOTOS (Unsplash)**
  to be swapped when the user sends real watch photos.
- FRESH COLLECTION is virtual: it lists every product flagged `isNew`
  (the 10 shoes + other "New" products, 16 total).

## Revisions — 18 Nov 2026
- Hero is now a Bata-style discrete carousel: one image at a time, auto-advances
  every ~4.5s with a smooth right-to-left slide, infinite loop, pauses on hover;
  round prev/next arrows appear on hover, clickable dots, touch swipe on mobile.
  Same size/shape as before (h-[380px] / sm:460px / lg:560px), image-only.
- Announcement bar removed; TrustStrip section removed.
- Header wishlist icon removed — wishlist lives inside the profile/account area.
  Header icons are now: search (desktop centre bar), cart, profile.
- Product details page (only) gates Add to Cart / Buy Now / Wishlist behind
  sign-in: logged-out users get a sign-in popup. Sign-in is a local demo
  session only — Google OAuth is NOT connected yet and nothing claims it is.
  Demo account: "Demo Shopper" (demo@shopstrike.local).
- Product cards no longer show a wishlist heart; wishlist stays on the
  product details page and QuickView.
- Mobile header has a search icon left of the cart; tapping it opens a
  blurred-backdrop search overlay with the same live search as desktop.
  The full-width mobile search bar is gone.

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
