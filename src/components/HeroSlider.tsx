"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { heroBanners } from "@/data/products";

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
 * Sizing: the banners are ~2.36:1. Mobile height h-[180px] keeps the
 * whole banner readable (nearly no crop); object-left on mobile keeps
 * the baked-in logo/text fully visible, sm:object-center on desktop.
 */
export default function HeroSlider() {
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

  const goTo = useCallback((real: number) => {
    if (locked.current) return;
    locked.current = true;
    setNoTransition(false);
    setPos(real + 1);
  }, []);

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

  return (
    <section
      ref={sectionRef}
      aria-label="Featured collections"
      aria-roledescription="carousel"
      className="group relative overflow-hidden bg-cream-deep"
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
        {track.map((src, i) => (
          <div
            key={`${src}-${i}`}
            aria-hidden={i - 1 !== realIndex}
            className="relative h-[180px] w-full shrink-0 sm:h-[320px] lg:h-[560px]"
          >
            <Image
              src={src}
              alt=""
              fill
              sizes="100vw"
              priority={i === 1}
              className="object-cover object-left sm:object-center"
            />
          </div>
        ))}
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

      {/* Dots — reflect the real slide index */}
      <div className="absolute inset-x-0 bottom-4 z-10 flex justify-center gap-2">
        {heroBanners.map((src, i) => (
          <button
            key={src}
            type="button"
            onClick={() => goTo(i)}
            aria-label={`Go to slide ${i + 1}`}
            aria-current={i === realIndex}
            className={`h-2.5 rounded-full transition-all duration-300 ${
              i === realIndex
                ? "w-7 bg-white shadow"
                : "w-2.5 bg-white/60 hover:bg-white/90"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
