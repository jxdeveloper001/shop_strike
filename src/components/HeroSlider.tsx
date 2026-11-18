"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { heroBanners } from "@/data/products";

const AUTO_ADVANCE_MS = 4500;
const SWIPE_MIN_PX = 50;

/**
 * Image-only hero carousel (Bata-style system, Shop Strike content):
 * one full-width image at a time, auto-advances every ~4.5s with a smooth
 * right-to-left slide, infinite loop, pauses on hover. Round prev/next
 * arrows fade in on hover; dots jump to a slide; touch swipe on mobile.
 * No text, no headings, no overlays on the images themselves.
 */
export default function HeroSlider() {
  const count = heroBanners.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const goTo = useCallback(
    (i: number) => setIndex(((i % count) + count) % count),
    [count],
  );
  const next = useCallback(() => goTo(index + 1), [goTo, index]);
  const prev = useCallback(() => goTo(index - 1), [goTo, index]);

  // Auto-advance; the effect re-runs whenever the slide or pause state
  // changes, so any manual navigation resets the timer.
  useEffect(() => {
    if (paused) return;
    const t = setTimeout(next, AUTO_ADVANCE_MS);
    return () => clearTimeout(t);
  }, [index, paused, next]);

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

  return (
    <section
      aria-label="Featured collections"
      aria-roledescription="carousel"
      className="group relative overflow-hidden bg-cream-deep"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div
        className="flex transition-transform duration-700 ease-in-out will-change-transform"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {heroBanners.map((src, i) => (
          <div
            key={src}
            aria-hidden={i !== index}
            className="relative h-[380px] w-full shrink-0 sm:h-[460px] lg:h-[560px]"
          >
            <Image
              src={src}
              alt=""
              fill
              sizes="100vw"
              priority={i === 0}
              className="object-cover"
            />
          </div>
        ))}
      </div>

      {/* Prev / next — hidden until the hero is hovered (desktop) */}
      <button
        type="button"
        onClick={prev}
        aria-label="Previous slide"
        className="absolute top-1/2 left-3 z-10 -translate-y-1/2 rounded-full bg-white/85 p-2.5 text-chocolate opacity-0 shadow-md ring-1 ring-line backdrop-blur transition-all duration-300 group-hover:opacity-100 hover:bg-white focus-visible:opacity-100 sm:left-5 sm:p-3"
      >
        <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
      </button>
      <button
        type="button"
        onClick={next}
        aria-label="Next slide"
        className="absolute top-1/2 right-3 z-10 -translate-y-1/2 rounded-full bg-white/85 p-2.5 text-chocolate opacity-0 shadow-md ring-1 ring-line backdrop-blur transition-all duration-300 group-hover:opacity-100 hover:bg-white focus-visible:opacity-100 sm:right-5 sm:p-3"
      >
        <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
      </button>

      {/* Dots */}
      <div className="absolute inset-x-0 bottom-4 z-10 flex justify-center gap-2">
        {heroBanners.map((src, i) => (
          <button
            key={src}
            type="button"
            onClick={() => goTo(i)}
            aria-label={`Go to slide ${i + 1}`}
            aria-current={i === index}
            className={`h-2.5 rounded-full transition-all duration-300 ${
              i === index
                ? "w-7 bg-white shadow"
                : "w-2.5 bg-white/60 hover:bg-white/90"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
