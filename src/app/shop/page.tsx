import { Suspense } from "react";
import ShopClient, { type ShopParams } from "./ShopClient";

/**
 * Server-rendered shop (2026-12-24 perf round). searchParams are read
 * here on the server and handed to ShopClient as `initial`, so the
 * product grid is part of the first HTML paint instead of appearing
 * after hydration and shoving the footer down (CLS was 0.31–0.35).
 * The Suspense fallback is a same-shaped skeleton, so even the
 * streamed-in swap does not move anything in the viewport.
 */
export default function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<ShopSkeleton />}>
      <ShopDynamic searchParams={searchParams} />
    </Suspense>
  );
}

async function ShopDynamic({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const get = (key: string) =>
    typeof sp[key] === "string" ? (sp[key] as string) : "";
  const initial: ShopParams = {
    q: get("q"),
    cat: get("cat") || "all",
    sale: get("sale") === "1",
    gender: get("gender"),
    sort: (get("sort") || "featured") as ShopParams["sort"],
  };
  return <ShopClient initial={initial} />;
}

/** Same footprint as the real page: heading, count line, filter row,
 *  and two rows of product cards (image 4/5 + name/price/button). */
function ShopSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="mx-auto max-w-7xl px-4 pt-10 pb-[150px] sm:px-6"
    >
      <div className="h-[34px] w-56 animate-pulse rounded-lg bg-cream-deep sm:h-[42px]" />
      <div className="mt-2 h-4 w-32 animate-pulse rounded bg-cream-deep" />
      <div className="mt-6 flex flex-wrap gap-2">
        {Array.from({ length: 7 }).map((_, i) => (
          <div
            key={i}
            className="h-9 w-24 animate-pulse rounded-full bg-cream-deep"
          />
        ))}
      </div>
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 10 }).map((_, i) => (
          <div
            key={i}
            style={{ borderRadius: "15% / 8.5%" }}
            className="overflow-hidden bg-white ring-1 ring-line"
          >
            <div className="aspect-[4/5] animate-pulse bg-cream-deep" />
            <div className="p-3">
              <div className="h-4 w-3/4 animate-pulse rounded bg-cream-deep" />
              <div className="mt-2 h-4 w-1/2 animate-pulse rounded bg-cream-deep" />
              <div
                style={{ borderRadius: "8% / 50%" }}
                className="mt-2.5 h-8 w-full animate-pulse bg-cream-deep"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
