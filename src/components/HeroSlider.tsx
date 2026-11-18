"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { heroBanners } from "@/data/products";

const AUTO_ADVANCE_MS = 4500;
const TRANSITION_MS = 700;
const SWIPE_MIN_PX = 50;

/**
 * Image-only hero carousel (Bata-style system, Shop Strike content):
 * one full-width image at a time, auto-advances every ~4.5s, each step
 * sliding the next image in from the right (track moves right-to-left).
 *
 * Seamless infinite loop via the clone technique: the track renders
 * [clone-of-last, ...slides, clone-of-first]. When the track lands on a
 * clone, the position instantly (no transition) resets to the matching
 * real slide — so the loop NEVER visibly jumps or refreshes; it just
 * keeps going right-to-left forever.
 *
 * Hovering the left half of the hero fades in the left (prev) arrow,
 * hovering the right half fades in the right (next) arrow — each side
 * independently. Touch swipe works on mobile. No text, no headings,
 * no overlays on the images themselves.
 */
export default function HeroSlider() {
  const n = heroBanners.length;
  // pos is the track position: 0 = clone of last, 1..n = real slides, n+1 = clone of first.
  const [pos, setPos] = useState(1);
  const [noTransition, setNoTransition] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hoverSide, setHoverSide] = useState<"left" | "right" | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const touchStartX = useRef<number | null>(null);
  const locked = useRef(false);

  const realIndex = (((pos - 1) % n) + n) % n;

  const goTo = useCallback(
    (real: number) => {
      if (locked.current) return;
      locked.current = true;
      setNoTransition(false);
      setPos(real + 1);
    },
    [],
  );

  const step = useCallback(
    (dir: 1 | -1) => {
      if (locked.current) return;
      locked.current = true;
      setNoTransition(false);
      setPos((p) => p + dir);
    },
    [],
  );

  const next = useCallback(() => step(1), [step]);
  const prev = useCallback(() => step(-1), [step]);

  // When the track lands on a clone, instantly reset to the matching
  // real slide (no transition), then unlock for the next move.
  useEffect(() => {
    if (pos === 0 || pos === n + 1) {
      const t = setTimeout(() => {
        setNoTransition(true);
        setPos(pos === 0 ? n : 1);
        // Deferred re-enable, same pattern as the rest of the codebase:
        // a setTimeout(0) reset avoids a set-state-in-effect error.
        setTimeout(() => {
          setNoTransition(false);
          locked.current = false;
        }, 0);
      }, TRANSITION_MS);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => {
      locked.current = false;
    }, TRANSITION_MS);
    return () => clearTimeout(t);
  }, [pos, n]);

  // Auto-advance; re-runs whenever the slide or pause state changes,
  // so any manual navigation resets the timer.
  useEffect(() => {
    if (paused) return;
    const t = setTimeout(next, AUTO_ADVANCE_MS);
    return () => clearTimeout(t);
  }, [pos, paused, next]);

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
  const track = [
    heroBanners[n - 1],
    ...heroBanners,
    heroBanners[0],
  ];

  return (
    <section
      ref={sectionRef}
      aria-label="Featured collections"
      aria-roledescription="carousel"
      className="group relative overflow-hidden bg-cream-deep"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        setPaused(false);
        setHoverSide(null);
      }}
      onMouseMove={onMouseMove}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div
        className={`flex will-change-transform ${
          noTransition
            ? ""
            : "transition-transform duration-700 ease-in-out"
        }`}
        style={{ transform: `translateX(-${pos * 100}%)` }}
      >
        {track.map((src, i) => (
          <div
            key={`${src}-${i}`}
            aria-hidden={i - 1 !== realIndex}
            className="relative h-[380px] w-full shrink-0 sm:h-[460px] lg:h-[560px]"
          >
            <Image
              src={src}
              alt=""
              fill
              sizes="100vw"
              priority={i === 1}
              className="object-cover"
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
