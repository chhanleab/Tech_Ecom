"use client";

import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import Image from "next/image";
import { Lock, ArrowLeft, Banknote, QrCode, CreditCard } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { SandboxPayment, type Payment } from "@/components/SandboxPayment";
import { BRAND } from "@/config/brand";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

export default function CheckoutPage() {
  const { items, promo, getSubtotalCents, getDiscountCents } = useCartStore();
  const { status, data: session } = useSession();
  const testCart = items.length > 0 && items.every(item => item.name.endsWith(" (Test)"));
  const mixedCart = !testCart && items.some(item => item.name.endsWith(" (Test)"));
  const [cardAvailable, setCardAvailable] = useState(false);
  const [sandboxAvailable, setSandboxAvailable] = useState(false);
  const [sandboxPayment, setSandboxPayment] = useState<Payment | null>(null);
  const [method, setMethod] = useState<"cash" | "payway" | "card">("cash");
  const sandbox = method === "payway" && testCart;
  useEffect(() => {
    fetch("/api/checkout/test").then(r => r.json()).then(data => {
      setSandboxAvailable(data.paywaySandbox === true);
      setCardAvailable(data.cardAvailable === true);
    }).catch(() => {});
  }, []);
  useEffect(() => { setMethod("cash"); setError(null); }, [testCart, mixedCart]);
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
    country: "KH",
    phone: ""
  });

  useEffect(() => {
    if (session?.user) setForm(f => ({ ...f, fullName: f.fullName || session.user?.name || "", email: f.email || session.user?.email || "" }));
  }, [session]);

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
      const lines = items.map(({ variantId, quantity }) => ({ variantId, quantity }));
      const cart = JSON.stringify(lines);
      const fingerprint = JSON.stringify([lines, form, method, shippingMethod, promo?.code]);
      if (requestKey.current.cart !== fingerprint) requestKey.current = { cart: fingerprint, id: crypto.randomUUID() };
      if (testCart) {
        const response = await fetch("/api/checkout/test", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items: lines, requestId: requestKey.current.id, provider: sandbox ? "payway-sandbox" : "test-cash", shippingAddress: form })
        });
        const data = await response.json();
        if (!response.ok) { setError(data.error || "Test checkout failed."); setLoading(false); return; }
        if (data.sandboxQr) {
          setSandboxPayment({ order: data.orderNumber, qr: data.sandboxQr, cents: data.totalCents, appLink: data.appLink, expiresAt: data.expiresAt, cart });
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
          paymentMethod: method === "card" ? "card" : "cash", requestId: requestKey.current.id,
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

      if (data.orderNumber) {
        useCartStore.getState().clearCart();
        window.location.assign("/account/orders#" + encodeURIComponent(data.orderNumber));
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

  if (mixedCart && !sandboxPayment) return (
    <main className="mx-auto max-w-2xl px-6 pb-24 pt-36">
      <section className="glass-surface rounded-panel border border-border p-6 sm:p-8">
        <h1 className="font-display text-3xl text-ink">Separate your test and store items</h1>
        <p className="my-4 text-sm text-muted">For an ABA simulator payment, keep only products marked (Test) in your bag. For a regular order, remove the test products.</p>
        <Button onClick={() => useCartStore.getState().openDrawer()}>Edit bag</Button>
      </section>
    </main>
  );
  if (items.length === 0 && !sandboxPayment) {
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
      {sandbox && loading && <div role="status" className="fixed inset-0 z-[100] grid place-items-center bg-black/60 px-5 backdrop-blur-sm"><div className="rounded-panel border border-border bg-surface px-8 py-6 text-ink shadow-glass">Preparing your ABA payment QR…</div></div>}
      {sandboxPayment && <SandboxPayment payment={sandboxPayment} close={() => setSandboxPayment(null)} />}
      <Link href="/shop" className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-ink">
        <ArrowLeft className="h-3.5 w-3.5" /> Continue Shopping
      </Link>
      <h1 className="mt-3 font-display text-4xl sm:text-5xl text-ink">
        Secure <em>Checkout</em>
      </h1>

      <form onSubmit={handleCheckout} className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-7">
          <div className="rounded-panel border border-border glass-surface p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-2xl text-ink">Contact &amp; delivery</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {([
                ["fullName", "Full name", "name", "text"], ["email", "Contact email", "email", "email"],
                ["phone", "Phone number", "tel", "tel"], ["line1", "Street address", "street-address", "text"],
                ["city", "City or district", "address-level2", "text"], ["state", "Province or region", "address-level1", "text"],
                ["postalCode", "Postal code", "postal-code", "text"], ["country", "Country code", "country", "text"]
              ] as const).map(([key, label, autoComplete, type]) => <label key={key} className="block text-sm text-ink">
                {label}<input required autoComplete={autoComplete} type={type} value={form[key]}
                  onChange={e => setForm({ ...form, [key]: e.target.value })}
                  className="mt-1.5 h-11 w-full rounded-xl border border-border bg-white/55 px-4 text-base text-ink focus:border-accent focus:outline-none dark:bg-white/[0.06]" />
              </label>)}
            </div>
          </div>
          <fieldset className="glass-surface rounded-panel border border-border p-6 sm:p-8" aria-label="Payment method">
            <h2 className="mb-4 font-display text-2xl">Payment method</h2>
            {([
              { id: "cash", label: "Cash on delivery", description: testCart ? "Try a cash order. No delivery or collection takes place." : "Pay the courier when your order arrives.", Icon: Banknote },
              ...(testCart && sandboxAvailable ? [{ id: "payway" as const, label: "ABA PayWay", description: "Scan a KHQR with the ABA simulator. Test payment only.", Icon: QrCode }] : []),
              ...(!testCart && cardAvailable ? [{ id: "card" as const, label: "Credit or debit card", description: "Pay securely through Stripe.", Icon: CreditCard }] : [])
            ] as const).map(({ id, label, description, Icon }) => <label key={id} className={`mb-2 flex cursor-pointer items-center gap-4 rounded-2xl border p-4 last:mb-0 ${method === id ? "border-accent bg-accent/10" : "border-border bg-surface/40"}`}>
              <Icon aria-hidden className="h-5 w-5 shrink-0 text-accent" />
              <span className="flex-1"><strong className="block text-sm">{label}</strong><span className="text-xs text-muted">{description}</span></span>
              <input type="radio" name="payment" checked={id === method} onChange={() => setMethod(id)} className="accent-accent" />
            </label>)}
          </fieldset>
          {!testCart && <>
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
                <span>Shipping</span>
                <span>{testCart || shippingCents === 0 ? "Free" : formatPrice(shippingCents)}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-lg font-semibold text-ink">
                <span>Total</span>
                <span>{formatPrice(testCart ? subtotal : total)}</span>
              </div>
            </div>

            {error && <p className="rounded-xl bg-red-500/10 p-3 text-xs text-red-600">{error}</p>}

            {(testCart || method === "cash") && status === "unauthenticated" ? <Link href="/account?callbackUrl=/checkout" className="block text-center underline">Sign in to place your order</Link> :
            <Button type="submit" size="lg" disabled={(testCart || method === "cash") && status === "loading"} loading={loading} className="w-full">
              <Lock className="h-4 w-4" /> {sandbox ? "Continue to ABA PayWay" : method === "cash" ? (testCart ? "Place test cash order" : "Place cash order") : "Continue to card payment"}
            </Button>}
          </div>
        </div>
      </form>
    </div>
  );
}
