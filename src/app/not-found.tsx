import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center">
      <p className="font-display text-7xl font-bold text-tan">404</p>
      <h1 className="mt-4 font-heading text-[40px] leading-none font-semibold italic text-chocolate">
        This page wandered off
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        The page you&apos;re looking for doesn&apos;t exist or has moved. Let&apos;s get you
        back to the leather.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="rounded-full bg-[var(--color-button-bg)] px-6 py-3 text-sm font-semibold text-[var(--color-button-text)] transition hover:bg-[var(--color-button-hover)]"
        >
          Back to Home
        </Link>
        <Link
          href="/shop"
          className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-chocolate ring-1 ring-line transition hover:bg-cream"
        >
          Shop All Products
        </Link>
      </div>
    </div>
  );
}
