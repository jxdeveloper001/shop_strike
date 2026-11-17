"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { formatBDT, getProduct } from "@/data/products";
import { useStore } from "@/context/StoreContext";

const FREE_DELIVERY_OVER = 3000;
const DELIVERY_FEE = 80;

export default function CartPage() {
  const { cart, setQty, removeFromCart, cartSubtotal, clearCart, showToast } = useStore();
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [orderNo, setOrderNo] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", address: "" });
  const [formError, setFormError] = useState("");

  const delivery = cartSubtotal >= FREE_DELIVERY_OVER || cartSubtotal === 0 ? 0 : DELIVERY_FEE;
  const total = cartSubtotal + delivery;

  const lines = useMemo(
    () =>
      cart
        .map((item) => ({ item, product: getProduct(item.id) }))
        .filter((l): l is { item: typeof cart[number]; product: NonNullable<ReturnType<typeof getProduct>> } => Boolean(l.product)),
    [cart],
  );

  const placeOrder = () => {
    if (!form.name.trim() || !form.phone.trim() || !form.address.trim()) {
      setFormError("Please fill in your name, phone and delivery address.");
      return;
    }
    setFormError("");
    const no = `SS-${Math.floor(10000 + Math.random() * 90000)}`;
    setOrderNo(no);
    clearCart();
    setCheckoutOpen(false);
  };

  if (orderNo) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E8F5E9]">
          <CheckCircle2 className="h-8 w-8 text-[#2E7D32]" />
        </span>
        <h1 className="mt-5 font-display text-3xl font-semibold text-chocolate">
          Order placed — thank you!
        </h1>
        <p className="mt-2 text-sm text-muted">
          Your order number is <strong className="text-chocolate">{orderNo}</strong>. Pay
          cash on delivery — we will call you to confirm shortly.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-block rounded-full bg-chocolate px-6 py-3 text-sm font-semibold text-white transition hover:bg-cocoa"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-cream-deep ring-1 ring-line">
          <ShoppingBag className="h-8 w-8 text-chocolate" />
        </span>
        <h1 className="mt-5 font-display text-3xl font-semibold text-chocolate">
          Your cart is empty
        </h1>
        <p className="mt-2 text-sm text-muted">
          Beautiful leather is waiting. Browse the collection and find your piece.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-block rounded-full bg-chocolate px-6 py-3 text-sm font-semibold text-white transition hover:bg-cocoa"
        >
          Shop Now
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-semibold text-chocolate sm:text-4xl">
        Shopping Cart
      </h1>
      <p className="mt-1 text-sm text-muted">
        {cart.reduce((s, i) => s + i.qty, 0)} item(s)
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <ul className="space-y-4 lg:col-span-2">
          {lines.map(({ item, product }) => (
            <li
              key={`${item.id}-${item.color}-${item.size}`}
              className="flex gap-4 rounded-2xl bg-white p-4 ring-1 ring-line"
            >
              <Link href={`/product/${product.id}`} className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-cream-deep sm:h-28 sm:w-24">
                <Image src={product.images[0]} alt={product.name} fill sizes="96px" className="object-cover" />
              </Link>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <Link
                    href={`/product/${product.id}`}
                    className="font-semibold text-ink transition hover:text-chocolate"
                  >
                    {product.name}
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id, item.color, item.size)}
                    aria-label={`Remove ${product.name} from cart`}
                    className="rounded-full p-1.5 text-muted transition hover:bg-cream-deep hover:text-[#A33327]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-0.5 text-xs text-muted">
                  {[item.color, item.size].filter(Boolean).join(" · ")}
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center rounded-full ring-1 ring-line">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => setQty(item.id, item.qty - 1, item.color, item.size)}
                      className="p-2 text-chocolate"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-7 text-center text-sm font-semibold">{item.qty}</span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => setQty(item.id, item.qty + 1, item.color, item.size)}
                      className="p-2 text-chocolate"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <span className="font-bold text-chocolate">
                    {formatBDT(product.price * item.qty)}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="h-fit rounded-2xl bg-white p-6 ring-1 ring-line lg:sticky lg:top-40">
          <h2 className="text-lg font-semibold text-chocolate">Order Summary</h2>
          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Subtotal</dt>
              <dd className="font-medium">{formatBDT(cartSubtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Delivery</dt>
              <dd className="font-medium">
                {delivery === 0 ? "Free" : formatBDT(delivery)}
              </dd>
            </div>
            {delivery > 0 && (
              <p className="text-xs text-muted">
                Add {formatBDT(FREE_DELIVERY_OVER - cartSubtotal)} more for free delivery.
              </p>
            )}
            <div className="flex justify-between border-t border-line pt-3 text-base font-bold text-chocolate">
              <dt>Estimated Total</dt>
              <dd>{formatBDT(total)}</dd>
            </div>
          </dl>
          <button
            type="button"
            onClick={() => setCheckoutOpen(true)}
            className="mt-5 w-full rounded-full bg-chocolate py-3.5 text-sm font-semibold text-white transition hover:bg-cocoa"
          >
            Checkout
          </button>
          <p className="mt-3 text-center text-xs text-muted">
            Cash on delivery available · Secure checkout
          </p>
          <button
            type="button"
            onClick={() => {
              clearCart();
              showToast("Cart cleared");
            }}
            className="mt-2 w-full text-center text-xs font-medium text-muted underline-offset-4 hover:underline"
          >
            Clear cart
          </button>
        </aside>
      </div>

      <AnimatePresence>
        {checkoutOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-6"
            onClick={() => setCheckoutOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Checkout"
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ type: "spring", damping: 26, stiffness: 300 }}
              className="relative w-full max-w-md rounded-t-3xl bg-white p-6 sm:rounded-3xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                aria-label="Close checkout"
                className="absolute top-4 right-4 rounded-full p-2 ring-1 ring-line transition hover:bg-cream"
              >
                <X className="h-4 w-4 text-chocolate" />
              </button>
              <h2 className="font-display text-2xl font-semibold text-chocolate">Checkout</h2>
              <p className="mt-1 text-sm text-muted">
                Total {formatBDT(total)} · Cash on delivery
              </p>
              <div className="mt-5 space-y-3">
                <label className="block">
                  <span className="text-xs font-semibold tracking-wide text-muted uppercase">
                    Full name
                  </span>
                  <input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Your name"
                    className="mt-1 w-full rounded-xl border border-line bg-cream px-4 py-3 text-sm focus:border-cocoa focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold tracking-wide text-muted uppercase">
                    Phone
                  </span>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="01XXXXXXXXX"
                    type="tel"
                    className="mt-1 w-full rounded-xl border border-line bg-cream px-4 py-3 text-sm focus:border-cocoa focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold tracking-wide text-muted uppercase">
                    Delivery address
                  </span>
                  <textarea
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    placeholder="House, road, area, city"
                    rows={3}
                    className="mt-1 w-full resize-none rounded-xl border border-line bg-cream px-4 py-3 text-sm focus:border-cocoa focus:outline-none"
                  />
                </label>
                {formError && <p className="text-sm text-[#A33327]">{formError}</p>}
                <button
                  type="button"
                  onClick={placeOrder}
                  className="w-full rounded-full bg-chocolate py-3.5 text-sm font-semibold text-white transition hover:bg-cocoa"
                >
                  Place Order — {formatBDT(total)}
                </button>
                <p className="text-center text-xs text-muted">
                  This is a frontend demo checkout — no payment is taken and no order is
                  sent to a server yet.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
