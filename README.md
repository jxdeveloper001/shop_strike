# Shop Strike — Premium Leather E-Commerce (Frontend)

- **GitHub:** https://github.com/jxdeveloper001/shop_strike (private, `main`)
- **Live:** not yet deployed — Vercel deploy blocked 2026-11-18 (Vercel connection lost access to the JNX team scope `jnx5`, 403 on all calls; needs disconnect + reconnect of the Vercel connector, then create project `shop-strike` linked to this repo).
- **Shoe photos:** the 10 real shoe jpgs ARE in the repo (`public/shoes/*.jpg`, commit `6c46a21`, uploaded via the GitHub website — the MCP tools reject binaries).
- **Hero banners + logo ARE in the repo now** (`public/hero/*.jpg` ×5 commit `7617cc5`, `public/logo.png` `b7c55eb`, `src/app/icon.png` `936a7b2` — all uploaded via the GitHub website 2026-11-18 ~14:44 and verified present).

A complete, responsive, frontend-only e-commerce storefront for **Shop Strike**, a
premium leather brand (shoes, wallets, watches, belts, bags, fresh collection).
Built with the ASTERA reference layout in mind: clean white header, big image-only
hero, round category circles, promo cards, Best Sellers grid, dark
banner — adapted to a warm off-white / wood-brown / chocolate / gold leather palette.

## Revisions — 18 Nov 2026 (round 5)
- Homepage removals: the three promo tiles (New Arrivals / Crafted for Work /
  Weekend Carry) are gone (`PromoCards.tsx` deleted) and the bottom
  "Crafted to Last" brand section is gone. Homepage is now hero, categories,
  Featured / Best Sellers / New Arrivals grids only.
- Secondary nav is now EXACTLY 5 items: Shop All (`/shop`), Offer
  (`/shop?sale=1`), Mens (`/shop?gender=mens`), Womens (`/shop?gender=womens`),
  Fresh Collection (`/category/fresh-collection`). It is also visible on mobile
  now (horizontal scroll row, no visible scrollbar).
- Shutter animation: scrolling DOWN slides the secondary nav up and closes it;
  scrolling UP slides it back down and opens it (300ms ease, main header stays
  put). First version flickered — collapsing the nav shifted the page and
  scroll-anchoring fired extra scroll events that flipped it straight back.
  Fix: a 400ms settle lock after each flip (ref-mirrored state, no re-render
  loops). Proven with REAL wheel scrolling + settle detection, desktop 1440px
  and mobile 390px, two full cycles each: top open (nav 39.5px desktop /
  47.5px mobile) → wheel-down settled closed (0px, opacity 0, aria-hidden)
  → wheel-up settled open again (39.5px / 47.5px), including a mid-page
  reopen (scrollY ~1493, not just at the top).
- Mens/Womens: new `gender` field on products (`men` | `women` | `unisex`).
  Mens = men + unisex (24 products), Womens = women + unisex (23 products).
  Men: 7 men's shoes (oxfords, brogue, boots, loafers) + 4 belts. Women: 3
  women's shoes (sandals, bow loafers, white flats) + 7 bags. Unisex: 7
  wallets + 5 watches + backpack. Offer = the 13 products with `oldPrice`
  (existing discounts, no new prices invented); shop heading shows "Offer".
- "Quick View" removed from product cards (button + trigger wiring gone);
  `QuickView.tsx` deleted, removed from layout + StoreContext. Other hover
  effects (image zoom, shadow) unchanged.
- Account page rebuilt as a sidebar layout: Profile, Wishlist, Cart, Settings
  (desktop left sidebar with counts + Log out; mobile pill tabs). Profile shows
  Name/Email (read-only, from Google account) + editable Phone/Address saved to
  localStorage (`shop-strike-profile`). Wishlist = compact saved-product rows.
  Cart = cart lines with qty steppers + subtotal + Go to Cart. Settings = 3
  toggles (order email / order SMS / newsletter) saved to localStorage
  (`shop-strike-settings`). No database — everything is device-only for now.
- Header profile icon (logged out) now opens the LoginModal directly
  (blurred backdrop, Continue with Google only); logged in it still
  links to /account.
- Footer "Developed by JNX" line removed (user will add it back later).
- BUG FIX found during verification: the demo login, cart and wishlist did NOT
  survive a page reload — the persist effects ran on mount with empty state
  and wiped localStorage before the deferred load read it. Both contexts now
  have a `hydrated` guard (persist only after the initial load). Verified:
  seeded auth/cart/wishlist survive reload and the account page renders
  logged-in with the saved phone/address.
- Verified: build green (51 pages), lint clean, curl 200 on all routes
  (/, /shop, /shop?sale=1, /shop?gender=mens|womens, /category/*, /account,
  /login, /cart, /wishlist). Screenshots in `preview/` (`r5-*`).

## Revisions — 18 Nov 2026 (round 4)
- Hero banners are now the user's 5 real banners (`public/hero/banner-{shoes,bags,wallets,watches,belts}.jpg`,
  wide ~2.36:1, logo/text baked in on the left). Heights re-tuned so the full banner
  reads on both sizes: h-[180px] mobile, sm:h-[320px], lg:h-[560px]; `object-left` on
  mobile so the baked-in logo/text is never cropped, `object-center` on desktop.
- Hero loop RE-FIXED (the user still saw a jump back): root cause was the reset
  re-enabling CSS transitions with a bare `setTimeout(0)`, which can fire BEFORE the
  browser paints the no-transition reset frame — so the browser animated the clone →
  real transform change as a fast rightward sweep. Fix: after the reset commits, a
  forced synchronous layout flush (`getBoundingClientRect` on the track) inside a
  `requestAnimationFrame`, and transitions are only re-enabled in a SECOND rAF.
  Proven with timed headless-Chrome screenshots (CDP): dot/transform sequence
  0/-100% → 1/-200% → 2/-300% → 3/-400% → 4/-500% → 0/-100% (wrap) → 1/-200%,
  and the wrap frame is pixel-identical to the settled first slide — no reverse
  motion. Per-side hover arrows verified (left hover → left arrow only, right
  hover → right arrow only, opacity 1/0 in both directions).
- Header now uses the horizontal SS logo (`public/logo.png` — background removed
  with PIL, transparent PNG, no visible box on the cream header). Favicon is the
  SS monogram (`src/app/icon.png`, 512×512, cropped from the logo).
- Category descriptions removed everywhere: no tagline under category circle
  names, and the category page header shows only the product count. The `tagline`
  field stays in the data (unused).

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
| `/` | Home — image-only hero slider, categories, Featured / Best Sellers / New Arrivals |
| `/shop` | All products — live search (`?q=`), category chips (`?cat=`), sale filter (`?sale=1` = Offer), gender filter (`?gender=mens|womens`), sort (featured / price / rating / newest) |
| `/category/[slug]` | Category listing (shoes, bags, belts, wallets, watch, fresh-collection) |
| `/product/[id]` | Gallery, colours, sizes, qty, Add to Cart, Buy Now, wishlist, specs, related products |
| `/cart` | Line items, qty steppers, remove, subtotal / delivery / total, COD checkout modal with order number |
| `/wishlist` | Saved products, remove, Add to Cart, empty state |
| `/login` | Continue with Google (integration-ready) + email |
| `/account` | Sidebar account — Profile (name/email/phone/address), Wishlist, Cart, Settings; guest view when logged out |
| `*` | Custom 404 (`not-found.tsx`) |

## Features

- **Hero slider — image only, no text/buttons/overlays.** Seamless infinite
  right-to-left loop (5 banners duplicated, CSS `translateX(0 → -50%)`, 36s linear),
  pauses on hover.
- **Live search** in the header (name / category / keyword, max 6 results with
  thumbnails, empty state, Enter → `/shop?q=…`).
- **Cart + wishlist** in React context (`src/context/StoreContext.tsx`), persisted
  to `localStorage` (`shop-strike-cart`, `shop-strike-wishlist`), with toast feedback.
  A `hydrated` guard stops the persist effects from wiping saved state before the
  initial load (round-5 fix — login/cart/wishlist now survive reloads).
- **Header icons in order:** cart (badge) → profile (opens sign-in popup when
  logged out, links to /account when logged in).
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
npm run build    # production build (61 static pages)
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
  (6 categories, 44 products) and the shop page wraps `useSearchParams` in
  `<Suspense>`; the footer year renders via a client component (no `new Date()`
  during prerender).

## Round 6 (2026-11-18)

- 10 real belt photos (`public/belts/*.jpg`) as 10 new BELTS products
  (৳2,450–4,450, generic names only); BELTS = 14 products, 44 total.
- Header: secondary nav section deleted (shutter code gone with it); the 5
  nav links (Shop All, Offer, Mens, Womens, Fresh Collection) live in the
  header right of the narrower search bar on desktop; mobile keeps the
  hamburger menu only (smooth open animation + closes on outside tap).
- Hero autoplay no longer pauses on hover — it keeps sliding every ~4.5s;
  per-side hover arrows unchanged.
- Product grids are 5 per row on desktop (2 mobile, 3 tablet); cards and
  category circles slightly smaller.
- Footer shortened (basic info only); product details page shortened with a
  square product image.
- Mens/Womens reviewed against the real photos: Two-Tone Penny Loafers are
  women's, Black Leather Sandals + both money bags are unisex; Mens = 35,
  Womens = 25 products.

## Supabase Auth (Google OAuth, 2026-11-18)

Google sign-in via Supabase Auth (`@supabase/ssr`). The backend (tables +
server order/OTP/profile APIs) was added 2026-11-18 — see "Guest + Google
Auth" below; the migration must still be applied in the Supabase dashboard
before the backend is live. The demo login was removed on 2026-11-18 —
Google sign-in is now the only sign-in method.

- Browser client: `src/lib/supabase/client.ts` (lazy, null when unconfigured)
- Server client: `src/lib/supabase/server.ts`
- Session refresh: `src/proxy.ts` + `src/lib/supabase/proxy.ts` (Next.js 16
  renamed `middleware.ts` to `proxy.ts`; a `middleware.ts` file would not run)
- OAuth callback: `src/app/auth/callback/route.ts` (exchanges `?code=` for a
  session, redirects to `next` or `/`; missing/invalid code → `/login`)
- Login UI: the existing Google buttons (modal + `/login` page) call
  `supabase.auth.signInWithOAuth({ provider: "google" })`; logout calls
  `supabase.auth.signOut()` for Google sessions.

### Environment variables (Vercel → Project → Settings → Environment Variables)

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://syjgzrljjntidlfndndc.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon public key — Supabase Dashboard → Project Settings → API → Project API keys → **anon public** |

### Manual setup remaining (Supabase dashboard)

1. Enable the Google provider: Authentication → Providers → Google →
   enable, with a Google Cloud OAuth Client ID + Secret.
2. Redirect URLs: Authentication → URL Configuration → Redirect URLs — add
   `https://shopstrike.vercel.app/auth/callback` (and
   `http://localhost:3000/auth/callback` for local dev).
3. Site URL: `https://shopstrike.vercel.app`.

Live Google click-through VERIFIED 2026-11-18 18:30 Dhaka: clicking
"Continue with Google" on live /login redirects to accounts.google.com
sign-in ("to continue to syjgzrljjntidlfndndc.supabase.co", scope
email+profile) with no fallback notice and no error — this also proves the
Google provider is enabled in Supabase. NOT yet verified: completing a
sign-in with a real Google account and landing back on the site with a
session (needs the user's own Google sign-in). The earlier fallback
("Google sign-in isn't connected yet") was caused by the serving deployment
having been built before the anon-key var was added to Vercel
(`NEXT_PUBLIC_*` vars inline at build time); the demo-removal redeploy
picked the key up.

## Demo login removed (2026-11-18)

The demo account is gone entirely — Google sign-in is the only way to sign
in now.

- `src/context/AuthContext.tsx`: DEMO_USER, `loginDemo`, the demo localStorage
  persistence (`shop-strike-auth`) and the `hydrated` guard are removed; the
  signed-in user comes only from the Supabase session. `ShopUser` no longer
  has a `source` field. A one-time mount effect clears any legacy
  `shop-strike-auth` key left in browsers (verified live: a seeded old demo
  session is gone after reload).
- `src/components/LoginModal.tsx` and `src/app/login/page.tsx`: the
  "Continue with demo account" buttons and demo copy are removed; the modal
  is Google-only. The login page was Google + email until the email section
  was removed 2026-11-18 (see "Guest + Google Auth" below) — it is now
  Google-only too. The "No account is created in this preview phase." line
  is gone too.
- `src/app/account/page.tsx`: the badge is now always "Signed in with
  Google" for a signed-in user; the guest view is unchanged.
- Kept intentionally: the cart checkout line "This is a frontend demo
  checkout" — it describes the payment-less checkout (no payment backend
  yet), not the demo account.
- Verified: build green, lint clean (0 errors, 0 warnings), curl 200 on
  /, /login, /account, /cart, /shop; live CDP checks on desktop 1440 +
  mobile 390 (modal, /login, /account guest view) show zero "demo" text.
  This push triggers a Vercel redeploy, which also picks up the Supabase
  env vars set for Production.

## Guest + Google Auth (2026-11-18)

Automatic guest shopping + Google-only sign-in + server orders API.
No email/password auth anywhere; no "Continue as Guest" button — guest
mode is automatic.

### Guest system

- Every browser gets a persistent guest id (`shop-strike-guest-id`,
  `guest_<uuid>`, created on first visit) exposed via `StoreContext`.
  It links guest orders made before sign-in and is kept after migration.
- Cart + wishlist persist in localStorage (same hydrated-guard pattern as
  before) and survive reload and browser reopen — verified with a real
  browser: add → reload → still there; add → clean browser close →
  reopen → still there. All localStorage access is try/catch; when
  storage is unavailable (e.g. private mode) state lives in memory and
  the profile says so.
- The product detail page no longer gates Add to Cart / Buy Now /
  Wishlist behind sign-in (it used to open the login modal for guests).
  Guests can do everything except sync across devices.
- Local order history (`shop-strike-orders`, newest 20) is recorded at
  checkout and shown on the account page.

### Guest profile

- `/account` when logged out is now the full Guest profile (same sidebar
  design): Name "Guest User", Account type "Guest", editable phone +
  address, cart/wishlist summary cards, and an Orders tab listing this
  browser's orders. No registration required. The sidebar offers
  "Sign in with Google" instead of "Log out".

### Google-only sign-in

- Email input + "Continue" button + email notices removed from `/login`
  (the modal was already Google-only). Google is the only sign-in method.
- OAuth client code unchanged (`src/lib/supabase/*`, `/auth/callback`,
  `src/proxy.ts`).

### Guest → Google migration

- On sign-in, `StoreContext` merges the guest's local cart/wishlist with
  the account's server rows (cart: union by product/variant, quantities
  summed; wishlist: union) and POSTs the merged set to `/api/sync`.
  The account's existing items are never overwritten with the guest set.
- If the backend is unreachable (migration not applied): nothing is
  cleared, the session keeps using local storage, no sync is claimed.
- If the sync POST fails: all guest data stays local and an error toast
  is shown. On success a confirmation toast is shown.

### Checkout

- COD modal unchanged in design. Guest checkout asks for full name,
  phone, full delivery address. The form prefills from the saved profile
  (server profile for signed-in users, device profile otherwise) and the
  last order, so details are not re-entered.
- Placing an order tries `POST /api/orders` first; on 503 (backend not
  configured) or a network error it falls back to the local order flow
  (SS-XXXXX number) and the confirmation says plainly the order is saved
  on this device and hasn't been sent to the shop. Validation errors
  (400/409/429) keep the cart and show the message.
- Saving details at checkout updates the device profile and, for
  signed-in users, `PUT /api/profile` when the backend exists.
- OTP: when Twilio is configured, guest checkout shows a "Verify your
  phone number" step (send 6-digit code → verify) and the order requires
  the verified token. When it is not configured there is no OTP step at
  all and guest orders proceed with `phone_verified=false` — the UI never
  claims a phone was verified.

### Server API routes (`src/app/api/`)

- `POST /api/orders` — server-side validation only: every product id
  must exist in the server catalog, qty integer 1–99, total RECOMPUTED
  from catalog prices (client totals ignored), name/phone/address
  required. Rate limit 5 orders / 10 min / IP (in-memory, per-instance —
  best-effort, not distributed). `Idempotency-Key` header required; a
  repeat key returns the existing order. Duplicate detection: same owner
  + same items + same total within 15 min → 409. Turnstile: a token is
  verified server-side only when one is sent and `TURNSTILE_SECRET_KEY`
  is set — no widget renders yet, so Turnstile is dormant. Without
  `SUPABASE_SERVICE_ROLE_KEY` or the tables → 503
  `order_backend_not_configured`.
- `GET/POST /api/otp/send`, `POST /api/otp/verify` — 6-digit SMS code
  via Twilio REST API (no extra SDK); only the SHA-256 hash is stored,
  10-minute expiry, 5-attempt limit. Without Twilio →
  `sms_provider_not_configured` (503); the code is never invented,
  never auto-verified, never returned to the client.
- `GET/PUT /api/profile` — signed-in user's saved profile (RLS-enforced
  via the session cookie). 503 when the table is missing.
- `GET/POST /api/sync` — cart/wishlist sync for signed-in users (GET
  returns server rows, POST replaces them with the merged set). 503 when
  the tables are missing.

### Database migration (NOT applied — needs the user)

- `supabase/migrations/0001_shop_strike_backend.sql` — `profiles`,
  `cart_items`, `wishlist_items`, `orders`, `otp_verifications`; RLS on
  all tables; users can only touch their own rows; guest orders are
  service-role only; `orders` has NO insert policy for browser clients;
  `otp_verifications` has no policies at all (service-role only).
- `supabase/README.md` — exact apply steps (Dashboard SQL Editor or
  `supabase db push`) + env var table + what works without each piece.

### New environment variables (Vercel Production, server only)

| Variable | Purpose |
| --- | --- |
| `SUPABASE_SERVICE_ROLE_KEY` | Server orders/OTP/sync. **Never** `NEXT_PUBLIC_*`, never in browser code. From Supabase Dashboard → Project Settings → API → `service_role` secret key. |
| `TWILIO_ACCOUNT_SID` / `TWILIO_AUTH_TOKEN` / `TWILIO_PHONE_NUMBER` (or `TWILIO_MESSAGING_SERVICE_SID`) | SMS OTP. Optional — without them guest orders proceed unverified. |
| `TURNSTILE_SECRET_KEY` + `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Cloudflare Turnstile bot check. Optional — no widget is rendered in the checkout yet, so no token is ever sent; the orders route verifies a token only if one is sent and the secret is set. Turnstile is dormant until a widget is added. |

### What is NOT operational yet

- **SMS OTP: NOT operational.** No Twilio credentials are configured;
  `GET /api/otp/send` returns `{"smsConfigured": false}` and the
  checkout shows no OTP step. Guest orders proceed with
  `phone_verified=false`.
- **Backend sync / server orders: NOT operational until the migration is
  applied AND `SUPABASE_SERVICE_ROLE_KEY` is set in Vercel.** Until
  then every order is the local SS-XXXXX flow and cart/wishlist sync is
  local-only (verified: `/api/orders` returns 503
  `order_backend_not_configured` for valid orders).
- **Guest→Google merge against the real backend: code-only, NOT tested
  live** — it needs a signed-in session plus the applied migration.
  The local-only path (merge skipped, nothing lost) is what runs today.
- **Turnstile: not configured and no widget renders.**

### Verified 2026-11-18 (local, port 3100)

- Build green (67 pages + 5 dynamic API routes), lint clean.
- Curl: 200 on /, /shop, /login, /account, /cart, /category/belts;
  `GET /api/otp/send` → `{"smsConfigured": false}`; `POST /api/otp/send`
  → 503 `sms_provider_not_configured`; `POST /api/orders` empty items →
  400 `invalid_items`, unknown product → 400 `unknown_product`, valid
  order → 503 `order_backend_not_configured`; `GET /api/profile` and
  `GET /api/sync` logged out → 401.
- Real browser (headless Chrome, desktop 1440 + mobile 390): guest adds
  a product to cart + wishlist from the shop card and the product page,
  reloads → items persist; guest profile shows "Guest User" / "Guest"
  with cart (2 items · ৳13,700) and wishlist (1 item); `/login` and the
  modal show Google only, zero email inputs; checkout shows name/phone/
  address with no OTP section; guest order SS-74684 placed, confirmation
  shows the honest "saved on this device" line, cart cleared, order
  listed in the Orders tab with "Saved on this device"; after a clean
  browser close + reopen (same profile) guest id, cart and wishlist are
  all still there. One test artifact noted: killing Chrome with SIGTERM
  (instead of a clean close) lost the last localStorage writes — a clean
  close preserves everything, which is the real-world close path.
