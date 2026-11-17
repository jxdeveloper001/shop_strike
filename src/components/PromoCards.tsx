import Link from "next/link";
import Image from "next/image";

const PROMOS = [
  {
    title: "New Arrivals",
    subtitle: "Fresh styles for brighter days",
    href: "/shop?sort=new",
    cta: "Shop New",
    image:
      "https://images.unsplash.com/photo-1591561954557-26941169b49e?q=80&w=1000&auto=format&fit=crop",
  },
  {
    title: "Crafted for Work",
    subtitle: "Polished pieces for modern professionals",
    href: "/category/shoes",
    cta: "Shop Workwear",
    image:
      "https://images.unsplash.com/photo-1449505278894-297fdb3edbc1?q=80&w=1000&auto=format&fit=crop",
  },
  {
    title: "Weekend Carry",
    subtitle: "Relaxed styles for everyday escapes",
    href: "/category/bags",
    cta: "Shop Weekend",
    image:
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?q=80&w=1000&auto=format&fit=crop",
  },
];

export default function PromoCards() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {PROMOS.map((p) => (
          <Link
            key={p.title}
            href={p.href}
            className="group relative block overflow-hidden rounded-2xl ring-1 ring-line"
          >
            <div className="relative aspect-[16/10]">
              <Image
                src={p.image}
                alt={p.title}
                fill
                sizes="(max-width: 640px) 100vw, 33vw"
                className="object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/5 to-transparent" />
              <div className="absolute bottom-0 left-0 p-5">
                <h3 className="font-display text-2xl font-semibold text-white">{p.title}</h3>
                <p className="mt-0.5 text-[13px] text-white/85">{p.subtitle}</p>
                <span className="mt-3 inline-block rounded-full bg-white px-4 py-2 text-xs font-semibold text-chocolate transition group-hover:bg-tan group-hover:text-chocolate">
                  {p.cta} →
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
