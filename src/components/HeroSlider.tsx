import Image from "next/image";
import { heroBanners } from "@/data/products";

/**
 * Image-only hero slider. No text, no buttons, no overlays.
 * Seamless infinite right-to-left loop: the 5 banners are rendered twice
 * and the track translates 0 → -50% on a linear infinite animation.
 */
export default function HeroSlider() {
  const slides = [...heroBanners, ...heroBanners];
  return (
    <section aria-label="Featured collections" className="overflow-hidden bg-cream-deep">
      <div className="hero-track flex animate-hero-slide will-change-transform">
        {slides.map((src, i) => (
          <div
            key={`${src}-${i}`}
            className="relative h-[380px] w-full shrink-0 sm:h-[460px] lg:h-[560px]"
          >
            <Image
              src={src}
              alt=""
              fill
              sizes="100vw"
              priority={i < 2}
              className="object-cover"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
