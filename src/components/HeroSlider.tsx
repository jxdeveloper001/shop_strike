"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image, { getImageProps } from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCatalog } from "@/context/CatalogContext";

/**
 * Zoomed-out mobile banner variants (2026-12-19): taller ~1.78:1 images
 * created per banner so the scene FILLS the mobile hero card top to
 * bottom — aligned, no ambient bars, nothing cropped. Keyed by a marker
 * in the banner URL (works for the static /hero/... paths and for DB rows
 * pointing at the same files). Banners without a mobile variant yet fall
 * back to the uncropped contain + ambient-backdrop treatment. Desktop
 * always uses the original wide banner.
 */
const MOBILE_BANNERS: Record<string, string> = {
  "banner-shoes": "/hero/banner-shoes-mobile.jpg",
  "banner-bags": "/hero/banner-bags-mobile.jpg",
  "banner-wallets": "/hero/banner-wallets-mobile.jpg",
  "banner-watches": "/hero/banner-watches-mobile.jpg",
  "banner-belts": "/hero/banner-belts-mobile.jpg",
};

function mobileVariant(src: string): string | null {
  if (src.includes("-mobile")) return null;
  for (const [marker, variant] of Object.entries(MOBILE_BANNERS)) {
    if (src.includes(marker)) return variant;
  }
  return null;
}

// Display width of the hero card: full-bleed-ish on mobile, inset
// (100vw - 3rem, capped 1400px) from sm up. Declared so the image
// optimizer serves a right-sized file instead of the 2048px original.
const HERO_SIZES =
  "(max-width: 639px) 100vw, (max-width: 1448px) calc(100vw - 3rem), 1400px";

/**
 * Optimizer props for one banner variant. Rendered through <picture>
 * (2026-12-24 perf round) so each device downloads ONLY its own
 * variant — previously both a `sm:hidden` mobile <Image> and a
 * `hidden sm:block` desktop <Image> were in the DOM and browsers
 * downloaded both (CSS-hidden images still load), plus every slide
 * loaded up front. Now: <source media> picks the variant, only the
 * first real slide is eager/fetchPriority=high, the rest are lazy.
 */
function bannerProps(src: string, mobile: boolean) {
  return getImageProps({
    src,
    alt: "",
    width: mobile ? 828 : 1600,
    height: mobile ? 466 : 678,
    sizes: HERO_SIZES,
  }).props;
}

const AUTO_ADVANCE_MS = 4500;
const TRANSITION_MS = 700;
const SWIPE_MIN_PX = 50;

/**
 * Image-only hero carousel (Bata-style system, Shop Strike banners):
 * one full-width image at a time, auto-advances every ~4.5s, each step
 * sliding the next image in from the right (track moves right-to-left).
 *
 * Seamless infinite loop via the clone technique: the track renders
 * [clone-of-last, ...slides, clone-of-first]. When the track lands on a
 * clone, the position instantly (no transition) resets to the matching
 * real slide — so the loop NEVER visibly jumps or refreshes; it just
 * keeps going right-to-left forever, including the last → first wrap.
 *
 * WHY THE PREVIOUS VERSION STILL JUMPED BACK (root cause, fixed here):
 * the reset re-enabled CSS transitions with a bare setTimeout(0). That
 * callback can fire BEFORE the browser paints the no-transition reset
 * frame — so the browser then saw the transform change from the clone
 * (pos n+1) to the real first slide (pos 1) WITH transitions on, and
 * animated that huge change as a fast rightward sweep: the visible
 * "jump back left-to-right" the user reported. The fix: after the reset
 * commits, force a synchronous layout flush (getBoundingClientRect on
 * the track) inside a requestAnimationFrame — guaranteeing the
 * no-transition transform is committed to the rendering pipeline —
 * and only re-enable transitions in a SECOND requestAnimationFrame.
 * Re-enabling the transition class alone (with no transform change)
 * cannot trigger an animation, so the reset is now truly invisible.
 *
 * Hovering the left half of the hero fades in the left (prev) arrow,
 * hovering the right half fades in the right (next) arrow — each side
 * independently. Touch swipe works on mobile. No text, no headings,
 * no overlays on the images themselves (the banners carry their own
 * baked-in logo/text).
 *
 * Sizing: the banners are ~2.36:1 (2048x868 / 1584x672). On mobile the
 * hero is a taller inset card (53vw, so the shape holds at every phone width — .hero-mobile-card
 * in globals.css). Cover-cropping a banner that wide into a card that
 * tall cut the right side off, so on mobile the FULL banner is shown
 * uncropped (object-contain) over an ambient backdrop of the same
 * banner, stretched + heavily blurred, so its tones continue the banner's own columns, with the banner's top/bottom edges softly
 * masked into it — no crop, no distortion, no empty bars. From sm up
 * the hero is the same inset curved card as mobile, scaled for
 * desktop (24px inset, max 1400px, elliptical corners, border,
 * shadow), with slide height at the banners' native 2.36:1 ratio so
 * the original wide banner fills the card uncropped.
 */
export default function HeroSlider() {
  const heroBanners = useCatalog().banners;
  const n = heroBanners.length;
  // pos is the track position: 0 = clone of last, 1..n = real slides, n+1 = clone of first.
  const [pos, setPos] = useState(1);
  const [noTransition, setNoTransition] = useState(false);
  const [hoverSide, setHoverSide] = useState<"left" | "right" | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);
  const locked = useRef(false);
  const resetRaf = useRef<number | null>(null);

  const realIndex = (((pos - 1) % n) + n) % n;

  const step = useCallback((dir: 1 | -1) => {
    if (locked.current) return;
    locked.current = true;
    setNoTransition(false);
    setPos((p) => p + dir);
  }, []);

  const next = useCallback(() => step(1), [step]);
  const prev = useCallback(() => step(-1), [step]);

  // Cancel any pending reset rAF on unmount / pos change.
  useEffect(() => {
    return () => {
      if (resetRaf.current !== null) cancelAnimationFrame(resetRaf.current);
    };
  }, []);

  // When the track lands on a clone, instantly reset to the matching
  // real slide (no transition), then unlock for the next move.
  useEffect(() => {
    if (pos === 0 || pos === n + 1) {
      const target = pos === 0 ? n : 1;
      const t = setTimeout(() => {
        setNoTransition(true);
        setPos(target);
        // Wait for the reset frame to be painted before re-enabling
        // transitions: first rAF + a forced synchronous layout flush
        // commits the no-transition transform; the second rAF then
        // re-enables transitions. The old setTimeout(0) re-enable could
        // fire before the paint and animate the reset as a jump back.
        resetRaf.current = requestAnimationFrame(() => {
          void trackRef.current?.getBoundingClientRect();
          resetRaf.current = requestAnimationFrame(() => {
            setNoTransition(false);
            locked.current = false;
          });
        });
      }, TRANSITION_MS);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => {
      locked.current = false;
    }, TRANSITION_MS);
    return () => clearTimeout(t);
  }, [pos, n]);

  // Auto-advance; re-runs whenever the slide changes, so any manual
  // navigation resets the timer. It deliberately does NOT pause on
  // hover — the carousel keeps sliding even while the mouse stays
  // over the hero; hovering only reveals the per-side arrows.
  useEffect(() => {
    const t = setTimeout(next, AUTO_ADVANCE_MS);
    return () => clearTimeout(t);
  }, [pos, next]);

  const onMouseMove = (e: React.MouseEvent) => {
    const el = sectionRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setHoverSide(e.clientX - rect.left < rect.width / 2 ? "left" : "right");
  };

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < SWIPE_MIN_PX) return;
    if (dx < 0) next();
    else prev();
  };

  // Track slides: clone of last, real slides, clone of first.
  const track = [heroBanners[n - 1], ...heroBanners, heroBanners[0]];

  // Preload ONLY the first slide, media-scoped so a phone never
  // preloads the desktop banner and vice versa. React hoists these
  // <link>s into <head>.
  const firstSrc = heroBanners[0];
  const firstMobile = firstSrc ? mobileVariant(firstSrc) : null;
  const firstDesktopProps = firstSrc ? bannerProps(firstSrc, false) : null;
  const firstMobileProps = firstMobile ? bannerProps(firstMobile, true) : null;

  return (
    <>
      {firstDesktopProps && (
        <link
          rel="preload"
          as="image"
          media={firstMobileProps ? "(min-width: 640px)" : undefined}
          imageSrcSet={firstDesktopProps.srcSet}
          imageSizes={HERO_SIZES}
          fetchPriority="high"
        />
      )}
      {firstMobileProps && (
        <link
          rel="preload"
          as="image"
          media="(max-width: 639px)"
          imageSrcSet={firstMobileProps.srcSet}
          imageSizes={HERO_SIZES}
          fetchPriority="high"
        />
      )}
    <section
      ref={sectionRef}
      aria-label="Featured collections"
      aria-roledescription="carousel"
      /* Mobile: .hero-mobile-card (globals.css) — inset card, elliptical
         7%/26% corners, border, soft shadow. From sm up the SAME card
         design at desktop scale: 24px inset (capped at 1400px wide),
         elliptical corners in the same family (5%/20% — at desktop
         proportions this lands at a similar absolute curve), same
         border + shadow. Slide height below follows the banners'
         native 2.36:1 ratio so the wide banner fills the card with
         no distortion and no heavy crop. */
      className="hero-mobile-card group relative overflow-hidden bg-cream-deep sm:mx-auto sm:mt-5 sm:w-[calc(100%-3rem)] sm:max-w-[1400px] sm:border sm:border-line sm:shadow-[0_24px_48px_-24px_rgba(59,35,20,0.45)] sm:rounded-[7px]"
      onMouseLeave={() => {
        setHoverSide(null);
      }}
      onMouseMove={onMouseMove}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div
        ref={trackRef}
        className={`flex will-change-transform ${
          noTransition ? "" : "transition-transform duration-700 ease-in-out"
        }`}
        style={{ transform: `translateX(-${pos * 100}%)` }}
      >
        {track.map((src, i) => {
          const mobile = mobileVariant(src);
          // Only the first real slide (track index 1) is eager/high
          // priority; clones and later slides lazy-load as the track
          // approaches them (auto-advance gives them 4.5s).
          const eager = i === 1;
          return (
            <div
              key={`${src}-${i}`}
              aria-hidden={i - 1 !== realIndex}
              className="relative h-[53vw] w-full shrink-0 overflow-hidden sm:h-[min(calc((100vw-3rem)/3.05),460px)]"
            >
              {mobile ? (
                /* One <picture> per slide: the browser downloads only
                   the variant matching its viewport. The zoomed-out
                   mobile banner fills the card top to bottom; the
                   wide desktop banner fills the desktop card — both
                   object-cover, same curves/behaviour as before. */
                <picture>
                  <source
                    media="(max-width: 639px)"
                    srcSet={bannerProps(mobile, true).srcSet}
                    sizes={HERO_SIZES}
                  />
                  {/* Art-directed <picture>; optimizer srcSet from getImageProps. */}
                  <img
                    {...bannerProps(src, false)}
                    alt=""
                    loading={eager ? "eager" : "lazy"}
                    fetchPriority={eager ? "high" : "low"}
                    // No .hero-banner-img mask here (owner 2026-12-26):
                    // the mobile variant fills the card, and the old
                    // edge-fade mask left white bands top/bottom.
                    className="hero-kenburns absolute inset-0 h-full w-full object-cover object-center"
                  />
                </picture>
              ) : (
                <>
                  {/* Mobile ambient backdrop: the same banner, blurred,
                      so the uncropped banner above sits in a filled
                      card, not bars. Used until a banner gets a mobile
                      variant. Decorative — always lazy. */}
                  <Image
                    src={src}
                    alt=""
                    fill
                    sizes={HERO_SIZES}
                    aria-hidden
                    loading="lazy"
                    className="scale-125 object-fill blur-[26px] brightness-[1.06] saturate-[0.92] sm:hidden"
                  />
                  <Image
                    src={src}
                    alt=""
                    fill
                    sizes={HERO_SIZES}
                    priority={eager}
                    loading={eager ? undefined : "lazy"}
                    className="hero-banner-img object-contain sm:object-cover sm:object-center"
                  />
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Prev — fades in only while hovering the LEFT half */}
      <button
        type="button"
        onClick={prev}
        aria-label="Previous slide"
        tabIndex={hoverSide === "left" ? 0 : -1}
        className={`absolute top-1/2 left-3 z-10 -translate-y-1/2 rounded-full bg-white/85 p-2.5 text-chocolate shadow-md ring-1 ring-line backdrop-blur transition-all duration-300 hover:bg-white focus-visible:opacity-100 focus-visible:scale-100 sm:left-5 sm:p-3 ${
          hoverSide === "left"
            ? "pointer-events-auto scale-100 opacity-100"
            : "pointer-events-none scale-90 opacity-0"
        }`}
      >
        <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
      </button>
      {/* Next — fades in only while hovering the RIGHT half */}
      <button
        type="button"
        onClick={next}
        aria-label="Next slide"
        tabIndex={hoverSide === "right" ? 0 : -1}
        className={`absolute top-1/2 right-3 z-10 -translate-y-1/2 rounded-full bg-white/85 p-2.5 text-chocolate shadow-md ring-1 ring-line backdrop-blur transition-all duration-300 hover:bg-white focus-visible:opacity-100 focus-visible:scale-100 sm:right-5 sm:p-3 ${
          hoverSide === "right"
            ? "pointer-events-auto scale-100 opacity-100"
            : "pointer-events-none scale-90 opacity-0"
        }`}
      >
        <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
      </button>

      {/* Slide indicators — gold pill for the active banner */}
      <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 sm:bottom-4">
        {heroBanners.map((src, i) => (
          <button
            key={src}
            type="button"
            aria-label={`Go to slide ${i + 1}`}
            aria-current={i === realIndex}
            onClick={() => {
              if (locked.current || i === realIndex) return;
              locked.current = true;
              setNoTransition(false);
              setPos(i + 1);
            }}
            className={`h-1.5 rounded-full shadow-sm transition-all duration-500 ${
              i === realIndex ? "w-7 bg-gold" : "w-1.5 bg-white/70 hover:bg-white"
            }`}
          />
        ))}
      </div>
    </section>
    </>
  );
}
