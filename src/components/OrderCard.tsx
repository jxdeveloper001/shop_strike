"use client";

import Image from "@/components/SmartImage";
import { formatBDT } from "@/lib/format";
import { useCatalog, catalogProduct } from "@/context/CatalogContext";
import type { LocalOrder } from "@/context/StoreContext";

/**
 * One order as ONE compact container: order number + Pending + COD,
 * the items, who it goes to, and the totals — everything in a single
 * card so the report stays short vertically. Used for the fresh order
 * and for every past order in the history, so they all look the same.
 * Shown in the account's Orders section — never on the cart page.
 */
export default function OrderCard({ order }: { order: LocalOrder }) {
  const catalog = useCatalog();
  const subtotal = order.items.reduce((s, i) => s + i.price * i.qty, 0);
  const deliveryFee = Math.max(0, order.total - subtotal);
  const itemCount = order.items.reduce((s, i) => s + i.qty, 0);
  const placedDate = new Date(order.date);
  const dateLabel = placedDate.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const timeLabel = placedDate.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return (
    <section className="rounded-[5px] bg-white p-4 ring-1 ring-line sm:p-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-bold text-chocolate">Order {order.orderNo}</span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-semibold text-[#92400E] ring-1 ring-[#FDE68A]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" />
          Pending
        </span>
        <span className="rounded-full bg-cream-deep px-2.5 py-0.5 text-[11px] font-semibold text-chocolate ring-1 ring-line">
          Cash on Delivery
        </span>
        <span className="ml-auto text-xs text-muted">
          {dateLabel} · {timeLabel}
        </span>
      </div>
      <p className="mt-2 text-xs text-muted">{itemCount} item(s)</p>
      <ul className="mt-2 divide-y divide-line">
        {order.items.map((item) => {
          const product = catalogProduct(catalog, item.id);
          return (
            <li
              key={`${item.id}-${item.color}-${item.size}`}
              className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0"
            >
              <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-lg bg-cream-deep">
                {product && (
                  <Image
                    src={product.images[0]}
                    alt={item.name}
                    fill
                    sizes="40px"
                    cdnWidth={80}
                    className="object-cover"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">{item.name}</p>
                <p className="text-xs text-muted">
                  {[item.color, item.size].filter(Boolean).join(" · ")}
                  {[item.color, item.size].filter(Boolean).length > 0 ? " · " : ""}
                  {item.qty} × {formatBDT(item.price)}
                </p>
              </div>
              <span className="shrink-0 text-sm font-bold text-chocolate">
                {formatBDT(item.price * item.qty)}
              </span>
            </li>
          );
        })}
      </ul>
      <div className="mt-2 space-y-1.5 border-t border-line pt-3 text-sm">
        <div className="flex items-baseline justify-between gap-3">
          <span className="shrink-0 text-muted">Deliver to</span>
          <span className="text-right font-medium text-ink">
            {order.name} · {order.phone}
          </span>
        </div>
        <p className="text-right text-muted">{order.address}</p>
        <div className="flex justify-between">
          <span className="text-muted">Subtotal</span>
          <span className="font-medium">{formatBDT(subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted">Delivery</span>
          <span className="font-medium">
            {deliveryFee === 0 ? "Free" : formatBDT(deliveryFee)}
          </span>
        </div>
        <div className="flex justify-between border-t border-line pt-2 text-base font-bold text-chocolate">
          <span>Total</span>
          <span>{formatBDT(order.total)}</span>
        </div>
        <p className="text-xs text-muted">
          Cash on delivery — no payment is taken online.
        </p>
      </div>
    </section>
  );
}
