"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "@/components/SmartImage";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { formatBDT } from "@/lib/format";
import { useCatalog, catalogProduct } from "@/context/CatalogContext";
import { useStore, type LocalOrder } from "@/context/StoreContext";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

const FREE_DELIVERY_OVER = 3000;
const DELIVERY_FEE = 80;
const PROFILE_KEY = "shop-strike-profile";

function newIdempotencyKey(): string {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
  } catch {
    /* fall through */
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

export default function CartPage() {
  const { cart, setQty, removeFromCart, cartSubtotal, clearCart, showToast, guestId, orders, recordOrder, markCartSeen } = useStore();
  const catalog = useCatalog();
  const router = useRouter();
  const { user, openLoginModal } = useAuth();
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", address: "" });
  const [formError, setFormError] = useState("");
  const [placing, setPlacing] = useState(false);
  // OTP (guest orders, only when the SMS provider is configured — see
  // GET /api/otp/send). When it is not configured there is no OTP step
  // at all and the order proceeds with phone_verified=false.
  const [otpConfigured, setOtpConfigured] = useState<boolean | null>(null);
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);
  const [verificationId, setVerificationId] = useState<string | null>(null);
  const [otpError, setOtpError] = useState("");
  const [otpBusy, setOtpBusy] = useState(false);

  const delivery = cartSubtotal >= FREE_DELIVERY_OVER || cartSubtotal === 0 ? 0 : DELIVERY_FEE;
  const total = cartSubtotal + delivery;

  // Opening the cart marks it as seen — the header badge (new items
  // since the last visit) clears, and it comes back only when more
  // items are added.
  useEffect(() => {
    markCartSeen();
  }, [markCartSeen]);


  const lines = useMemo(
    () =>
      cart
        .map((item) => ({ item, product: catalogProduct(catalog, item.id) }))
        .filter((l): l is { item: typeof cart[number]; product: NonNullable<ReturnType<typeof catalogProduct>> } => Boolean(l.product)),
    [cart, catalog],
  );

  // Prefill the checkout form so nobody re-enters the same details:
  // signed-in name, saved profile, then the last order's details.
  useEffect(() => {
    const t = setTimeout(() => {
      let phone = "";
      let address = "";
      try {
        const raw = localStorage.getItem(PROFILE_KEY);
        if (raw) {
          const p = JSON.parse(raw) as { phone?: string; address?: string };
          phone = p.phone ?? "";
          address = p.address ?? "";
        }
      } catch {
        /* storage unavailable */
      }
      const last = orders[0];
      setForm({
        name: user?.name ?? last?.name ?? "",
        phone: phone || last?.phone || "",
        address: address || last?.address || "",
      });
      if (user) {
        fetch("/api/profile")
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => {
            if (!data?.profile) return;
            setForm((prev) => ({
              name: prev.name || user.name,
              phone: data.profile.phone || prev.phone,
              address:
                (Array.isArray(data.profile.addresses) && data.profile.addresses[0]) ||
                prev.address,
            }));
          })
          .catch(() => {
            /* server profile unavailable — local values stay */
          });
      }
    }, 0);
    return () => clearTimeout(t);
  }, [user, orders]);

  // When the checkout opens, find out whether SMS OTP exists (guests
  // only). Reset the OTP state for a fresh attempt each time.
  useEffect(() => {
    if (!checkoutOpen) return;
    // Reset the OTP state for a fresh attempt each time (deferred, as
    // elsewhere in the app — no synchronous setState-in-effect).
    const t = setTimeout(() => {
      setOtpSent(false);
      setOtpCode("");
      setOtpVerified(false);
      setVerificationId(null);
      setOtpError("");
      setOtpConfigured(null);
    }, 0);
    if (user) {
      const u = setTimeout(() => setOtpConfigured(false), 0);
      return () => {
        clearTimeout(t);
        clearTimeout(u);
      };
    }
    let cancelled = false;
    fetch("/api/otp/send")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled) setOtpConfigured(data?.smsConfigured === true);
      })
      .catch(() => {
        if (!cancelled) setOtpConfigured(false);
      });
    return () => {
      clearTimeout(t);
      cancelled = true;
    };
  }, [checkoutOpen, user]);

  const sendOtp = async () => {
    if (!form.phone.trim()) {
      setOtpError("Enter your phone number first.");
      return;
    }
    setOtpBusy(true);
    setOtpError("");
    try {
      const res = await fetch("/api/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: form.phone.trim() }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string; message?: string } | null;
      if (!res.ok) {
        setOtpError(data?.message ?? "The code could not be sent — please try again.");
        return;
      }
      setOtpSent(true);
      showToast("Verification code sent");
    } catch {
      setOtpError("The code could not be sent — please try again.");
    } finally {
      setOtpBusy(false);
    }
  };

  const verifyOtp = async () => {
    if (!/^\d{6}$/.test(otpCode.trim())) {
      setOtpError("Enter the 6-digit code sent to your phone.");
      return;
    }
    setOtpBusy(true);
    setOtpError("");
    try {
      const res = await fetch("/api/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: form.phone.trim(), code: otpCode.trim() }),
      });
      const data = (await res.json().catch(() => null)) as {
        verified?: boolean;
        verificationId?: string;
        message?: string;
      } | null;
      if (!res.ok || !data?.verified) {
        setOtpError(data?.message ?? "Wrong code — please try again.");
        return;
      }
      setOtpVerified(true);
      setVerificationId(data.verificationId ?? null);
      showToast("Phone verified");
    } catch {
      setOtpError("Verification failed — please try again.");
    } finally {
      setOtpBusy(false);
    }
  };

  const saveDetailsForNextTime = () => {
    try {
      localStorage.setItem(
        PROFILE_KEY,
        JSON.stringify({ phone: form.phone.trim(), address: form.address.trim() }),
      );
    } catch {
      /* storage unavailable */
    }
    if (user) {
      fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: form.name.trim(),
          phone: form.phone.trim(),
          addresses: form.address.trim() ? [form.address.trim()] : [],
        }),
      }).catch(() => {
        /* server profile unavailable — local copy is saved */
      });
    }
  };

  const placeOrder = async () => {
    if (placing) return;
    // Sign-in required: a guest cannot place an order — the Google
    // sign-in popup opens instead (same as the profile icon).
    if (!user) {
      openLoginModal();
      return;
    }
    if (!form.name.trim() || !form.phone.trim() || !form.address.trim()) {
      setFormError("Please fill in your name, phone and delivery address.");
      return;
    }
    if (otpConfigured && !user && !otpVerified) {
      setFormError("Please verify your phone number with the SMS code first.");
      return;
    }
    setFormError("");
    setPlacing(true);

    const items = lines.map(({ item }) => ({
      id: item.id,
      qty: item.qty,
      color: item.color,
      size: item.size,
    }));
    const orderItems = lines.map(({ item, product }) => ({
      id: item.id,
      name: product.name,
      price: product.price,
      qty: item.qty,
      color: item.color,
      size: item.size,
    }));

    // Try the server order first: prices/totals are recomputed from the
    // catalog server-side, so the browser can never change what an order
    // costs. Any failure to reach the backend falls back to the local
    // order flow below — never a fake server confirmation.
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": newIdempotencyKey(),
        },
        body: JSON.stringify({
          customer_name: form.name.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          items,
          guest_id: user ? undefined : guestId,
          verification_id: verificationId ?? undefined,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        orderId?: string;
        orderNumber?: string;
        total?: number;
        phoneVerified?: boolean;
        error?: string;
        message?: string;
      } | null;

      if (res.ok && data?.orderNumber) {
        const order: LocalOrder = {
          orderNo: data.orderNumber,
          serverOrderId: data.orderId ?? null,
          date: new Date().toISOString(),
          items: orderItems,
          total: typeof data.total === "number" ? data.total : total,
          name: form.name.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          phoneVerified: data.phoneVerified === true,
        };
        recordOrder(order);
        saveDetailsForNextTime();
        clearCart();
        setCheckoutOpen(false);
        setPlacing(false);
        // The order now lives in the account's Orders section — the
        // cart page shows no report, only the cart itself.
        router.push("/account?tab=orders");
        return;
      }
      if (res.status !== 503) {
        // A real validation/duplicate/rate-limit error: show it, keep
        // the cart and the form so the user can fix and retry.
        setFormError(data?.message ?? "The order could not be placed — please try again.");
        setPlacing(false);
        return;
      }
      // 503 = backend not configured → fall through to the local order.
    } catch {
      // Network error → fall through to the local order.
    }

    const no = `SS-${Math.floor(10000 + Math.random() * 90000)}`;
    const order: LocalOrder = {
      orderNo: no,
      serverOrderId: null,
      date: new Date().toISOString(),
      items: orderItems,
      total,
      name: form.name.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      phoneVerified: false,
    };
    recordOrder(order);
    saveDetailsForNextTime();
    clearCart();
    setCheckoutOpen(false);
    setPlacing(false);
    router.push("/account?tab=orders");
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 pt-10 pb-[150px] sm:px-6">
        <div className="py-14 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-cream-deep ring-1 ring-line">
            <ShoppingBag className="h-8 w-8 text-chocolate" />
          </span>
          <h1 className="mt-5 font-heading text-[40px] leading-none font-semibold italic text-chocolate">
            Your cart is empty
          </h1>
          <p className="mt-2 text-sm text-muted">
            Beautiful leather is waiting. Browse the collection and find your piece.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-block rounded-full bg-[var(--color-button-bg)] px-6 py-3 text-sm font-semibold text-[var(--color-button-text)] transition hover:bg-[var(--color-button-hover)]"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 pb-[150px] sm:px-6">
      <h1 className="font-heading text-[40px] leading-none font-semibold italic text-chocolate sm:text-4xl">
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
              className="flex gap-4 rounded-[5px] bg-white p-4 shadow-[0_16px_36px_-28px_rgba(59,35,20,0.5)] ring-1 ring-line transition duration-300 hover:ring-tan/60"
            >
              <Link href={`/product/${product.id}`} className="relative h-24 w-20 shrink-0 overflow-hidden rounded-[5px] bg-cream-deep sm:h-28 sm:w-24">
                <Image cdnWidth={192} src={product.images[0]} alt={product.name} fill sizes="96px" className="object-cover" />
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

        <aside className="h-fit rounded-[5px] bg-white p-6 shadow-[0_24px_48px_-32px_rgba(59,35,20,0.55)] ring-1 ring-line lg:sticky lg:top-40">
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
            onClick={() => (user ? setCheckoutOpen(true) : openLoginModal())}
            className="mt-5 w-full rounded-full bg-[var(--color-button-bg)] py-3.5 text-sm font-semibold text-[var(--color-button-text)] transition hover:bg-[var(--color-button-hover)]"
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
              className="relative w-full max-w-md rounded-t-3xl bg-white p-6 sm:rounded-[5px]"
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
              <h2 className="font-heading text-[30px] leading-none font-semibold italic text-chocolate">Checkout</h2>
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
                    className="mt-1 w-full rounded-[5px] border border-line bg-cream px-4 py-3 text-sm focus:border-cocoa focus:outline-none"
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
                    className="mt-1 w-full rounded-[5px] border border-line bg-cream px-4 py-3 text-sm focus:border-cocoa focus:outline-none"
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
                    className="mt-1 w-full resize-none rounded-[5px] border border-line bg-cream px-4 py-3 text-sm focus:border-cocoa focus:outline-none"
                  />
                </label>

                {otpConfigured && !user && (
                  <div className="rounded-[5px] bg-cream p-4 ring-1 ring-line">
                    {otpVerified ? (
                      <p className="flex items-center gap-2 text-sm font-semibold text-[#2E7D32]">
                        <CheckCircle2 className="h-4 w-4" />
                        Phone verified — you can place the order.
                      </p>
                    ) : (
                      <>
                        <p className="text-sm font-semibold text-ink">
                          Verify your phone number
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-muted">
                          We&apos;ll text a 6-digit code to the number above to confirm your
                          order.
                        </p>
                        {!otpSent ? (
                          <button
                            type="button"
                            onClick={sendOtp}
                            disabled={otpBusy}
                            className="mt-3 w-full rounded-full bg-[var(--color-button-bg)] py-2.5 text-sm font-semibold text-[var(--color-button-text)] transition hover:bg-[var(--color-button-hover)] disabled:opacity-70"
                          >
                            {otpBusy ? "Sending…" : "Send verification code"}
                          </button>
                        ) : (
                          <div className="mt-3 flex gap-2">
                            <input
                              value={otpCode}
                              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                              placeholder="6-digit code"
                              inputMode="numeric"
                              className="min-w-0 flex-1 rounded-[5px] border border-line bg-white px-4 py-2.5 text-sm tracking-widest focus:border-cocoa focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={verifyOtp}
                              disabled={otpBusy}
                              className="shrink-0 rounded-full bg-[var(--color-button-bg)] px-5 py-2.5 text-sm font-semibold text-[var(--color-button-text)] transition hover:bg-[var(--color-button-hover)] disabled:opacity-70"
                            >
                              {otpBusy ? "Checking…" : "Verify"}
                            </button>
                          </div>
                        )}
                        {otpSent && (
                          <button
                            type="button"
                            onClick={sendOtp}
                            disabled={otpBusy}
                            className="mt-2 text-xs font-medium text-cocoa underline-offset-4 hover:underline disabled:opacity-70"
                          >
                            Resend code
                          </button>
                        )}
                      </>
                    )}
                    {otpError && <p className="mt-2 text-sm text-[#A33327]">{otpError}</p>}
                  </div>
                )}

                {formError && <p className="text-sm text-[#A33327]">{formError}</p>}
                <button
                  type="button"
                  onClick={placeOrder}
                  disabled={placing}
                  className="w-full rounded-full bg-[var(--color-button-bg)] py-3.5 text-sm font-semibold text-[var(--color-button-text)] transition hover:bg-[var(--color-button-hover)] disabled:opacity-70"
                >
                  {placing ? "Placing order…" : `Place Order — ${formatBDT(total)}`}
                </button>
                <p className="text-center text-xs text-muted">
                  Cash on delivery — no payment is taken online.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
