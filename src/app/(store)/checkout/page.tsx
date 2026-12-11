"use client";

import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import Image from "next/image";
import { Lock, ArrowLeft } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { BRAND } from "@/config/brand";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

export default function CheckoutPage() {
  const { items, promo, getSubtotalCents, getDiscountCents } = useCartStore();
  const { status } = useSession();
  const testCart = items.length > 0 && items.every(item => item.name.endsWith(" (Test)"));
  const [sandboxAvailable, setSandboxAvailable] = useState(false);
  const [sandboxPayment, setSandboxPayment] = useState<{ order: string; qr: string } | null>(null);
  const [sandbox, setSandbox] = useState(false);
  useEffect(() => {
    if (testCart) fetch("/api/checkout/test").then(r => r.json()).then(data => setSandboxAvailable(data.paywaySandbox === true)).catch(() => {});
  }, [testCart]);
  const requestKey = useRef({ cart: "", id: "" });
  const [shippingMethod, setShippingMethod] = useState<"standard" | "express">("standard");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "US",
    phone: ""
  });

  const subtotal = getSubtotalCents();
  const discount = getDiscountCents();
  const net = Math.max(0, subtotal - discount);
  const shippingCents =
    shippingMethod === "express"
      ? BRAND.expressShippingCents
      : net >= BRAND.freeShippingThresholdCents
      ? 0
      : BRAND.standardShippingCents;
  const total = net + shippingCents;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (testCart) {
        const lines = items.map(({ variantId, quantity }) => ({ variantId, quantity }));
        const cart = JSON.stringify(lines);
        if (requestKey.current.cart !== cart) requestKey.current = { cart, id: crypto.randomUUID() };
        const response = await fetch("/api/checkout/test", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items: lines, requestId: requestKey.current.id, provider: sandbox ? "payway-sandbox" : "test" })
        });
        const data = await response.json();
        if (!response.ok) { setError(data.error || "Test checkout failed."); setLoading(false); return; }
        if (data.sandboxQr) {
          setSandboxPayment({ order: data.orderNumber, qr: data.sandboxQr });
          setLoading(false);
          return;
        }
        useCartStore.getState().clearCart();
        window.location.assign("/account/orders#" + encodeURIComponent(data.orderNumber));
        return;
      }
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
          shippingAddress: form,
          shippingMethod,
          promoCode: promo?.code
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to initiate Stripe checkout.");
        setLoading(false);
        return;
      }

      if (data.url) {
        window.location.href = data.url;
      }
    } catch {
      setError("Network error initiating checkout.");
      setLoading(false);
    }
  };

  if (sandboxPayment) return (
    <main className="mx-auto max-w-md px-6 pt-32 text-center">
      <h1 className="font-display text-3xl">ABA PayWay sandbox</h1>
      <p className="my-3 text-sm">Use ABA's sandbox payment simulator for this test order.</p>
      <img src={sandboxPayment.qr} alt="ABA sandbox payment QR code" className="mx-auto w-64 max-w-full" />
      <p className="my-3">{sandboxPayment.order}</p>
      <Link className="underline" href={"/account/orders#" + sandboxPayment.order}>Check order status</Link>
    </main>
  );
  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-6 pt-36 pb-24 text-center">
        <h1 className="font-display text-4xl text-ink">Your bag is empty</h1>
        <p className="mt-3 text-muted">Add hardware to your bag before checking out.</p>
        <Link href="/shop" className="mt-8 inline-block">
          <Button>Return to Catalog</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-6 pt-32 pb-24">
      <Link href="/shop" className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-ink">
        <ArrowLeft className="h-3.5 w-3.5" /> Continue Shopping
      </Link>
      <h1 className="mt-3 font-display text-4xl sm:text-5xl text-ink">
        Secure <em>Checkout</em>
      </h1>

      <form onSubmit={handleCheckout} className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-7">
          {testCart ? <section className="glass-surface rounded-panel border border-border p-6">
            <h2 className="font-display text-2xl">Test checkout</h2>
            <p className="mt-2 text-sm">This order is saved to your account for testing. No payment or delivery is involved.</p>
            {sandboxAvailable && <label className="mt-4 flex items-center gap-2">
              <input type="checkbox" checked={sandbox} onChange={e => setSandbox(e.target.checked)} />
              Try ABA PayWay sandbox with test payment details
            </label>}
          </section> : <>
          <div className="rounded-panel border border-border glass-surface p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-2xl text-ink">Delivery Details</h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-muted mb-1.5">Full Name *</label>
                <input
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="h-11 w-full rounded-xl border border-border bg-white/50 dark:bg-white/[0.06] backdrop-blur-md px-4 text-base sm:text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted mb-1.5">Email for Receipt *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="h-11 w-full rounded-xl border border-border bg-white/50 dark:bg-white/[0.06] backdrop-blur-md px-4 text-base sm:text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-muted mb-1.5">Street Address *</label>
              <input
                required
                value={form.line1}
                onChange={(e) => setForm({ ...form, line1: e.target.value })}
                className="h-11 w-full rounded-xl border border-border bg-white/50 dark:bg-white/[0.06] backdrop-blur-md px-4 text-base sm:text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-muted mb-1.5">City *</label>
                <input
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="h-11 w-full rounded-xl border border-border bg-white/50 dark:bg-white/[0.06] backdrop-blur-md px-4 text-base sm:text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted mb-1.5">State / Region *</label>
                <input
                  required
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="h-11 w-full rounded-xl border border-border bg-white/50 dark:bg-white/[0.06] backdrop-blur-md px-4 text-base sm:text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted mb-1.5">Postal Code *</label>
                <input
                  required
                  value={form.postalCode}
                  onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                  className="h-11 w-full rounded-xl border border-border bg-white/50 dark:bg-white/[0.06] backdrop-blur-md px-4 text-base sm:text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Shipping Method */}
          <div className="rounded-panel border border-border glass-surface p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-2xl text-ink">Courier Speed</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setShippingMethod("standard")}
                className={`rounded-2xl border p-4 text-left transition-all ${
                  shippingMethod === "standard" ? "border-accent bg-accent/5 ring-1 ring-accent" : "border-border bg-white/50 dark:bg-white/[0.06] backdrop-blur-md"
                }`}
              >
                <div className="flex justify-between font-medium text-sm text-ink">
                  <span>Insured Ground (3–5 Days)</span>
                  <span>{net >= BRAND.freeShippingThresholdCents ? "Free" : formatPrice(BRAND.standardShippingCents)}</span>
                </div>
                <p className="mt-1 text-xs text-muted">Signature required on hardware over $500.</p>
              </button>

              <button
                type="button"
                onClick={() => setShippingMethod("express")}
                className={`rounded-2xl border p-4 text-left transition-all ${
                  shippingMethod === "express" ? "border-accent bg-accent/5 ring-1 ring-accent" : "border-border bg-white/50 dark:bg-white/[0.06] backdrop-blur-md"
                }`}
              >
                <div className="flex justify-between font-medium text-sm text-ink">
                  <span>Priority Air (1–2 Days)</span>
                  <span>{formatPrice(BRAND.expressShippingCents)}</span>
                </div>
                <p className="mt-1 text-xs text-muted">Next-business-day dispatch before 2 PM.</p>
              </button>
            </div>
          </div>
          </>}
        </div>

        {/* Summary */}
        <div className="lg:col-span-5">
          <div className="rounded-panel border border-border glass-surface p-6 sm:p-8 space-y-6">
            <h2 className="font-display text-2xl text-ink">Order Summary</h2>

            <ul className="divide-y divide-border">
              {items.map((item) => (
                <li key={item.variantId} className="flex items-center gap-3 py-3">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-surface-alt">
                    <Image src={item.image} alt={item.name} fill className="object-cover" sizes="56px" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="truncate text-sm font-medium text-ink">{item.name}</div>
                    <div className="text-xs text-muted">{item.variantLabel} × {item.quantity}</div>
                  </div>
                  <div className="text-sm font-semibold text-ink">
                    {formatPrice(item.priceCents * item.quantity)}
                  </div>
                </li>
              ))}
            </ul>

            <div className="space-y-2 border-t border-border pt-4 text-sm">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {!testCart && discount > 0 && (
                <div className="flex justify-between text-accent font-medium">
                  <span>Promo ({promo?.code})</span>
                  <span>-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-muted">
                <span>{testCart && !sandbox ? "Test discount" : "Shipping"}</span>
                <span>{testCart ? (sandbox ? "Free" : "-" + formatPrice(subtotal)) : shippingCents === 0 ? "Free" : formatPrice(shippingCents)}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-lg font-semibold text-ink">
                <span>Total</span>
                <span>{formatPrice(testCart ? (sandbox ? subtotal : 0) : total)}</span>
              </div>
            </div>

            {error && <p className="rounded-xl bg-red-500/10 p-3 text-xs text-red-600">{error}</p>}

            {testCart && status === "unauthenticated" ? <Link href="/account?callbackUrl=/checkout" className="block text-center underline">Sign in to place a test order</Link> :
            <Button type="submit" size="lg" disabled={testCart && status === "loading"} loading={loading} className="w-full">
              <Lock className="h-4 w-4" /> {testCart ? (sandbox ? "Open ABA PayWay sandbox" : "Place test order") : `Pay with Stripe (${formatPrice(total)})`}
            </Button>}
          </div>
        </div>
      </form>
    </div>
  );
}
