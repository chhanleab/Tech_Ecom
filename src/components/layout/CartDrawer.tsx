"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { X, Plus, Minus, Trash2, Tag, Truck, ArrowRight } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { BRAND } from "@/config/brand";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

export function CartDrawer() {
  const {
    items,
    isOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
    promo,
    applyPromo,
    getSubtotalCents,
    getDiscountCents,
    getFreeShippingRemainingCents
  } = useCartStore();

  const [codeInput, setCodeInput] = useState("");
  const [promoError, setPromoError] = useState<string | null>(null);
  const [promoLoading, setPromoLoading] = useState(false);

  const subtotal = getSubtotalCents();
  const discount = getDiscountCents();
  const remaining = getFreeShippingRemainingCents();
  const progressPct = Math.min(100, ((subtotal - discount) / BRAND.freeShippingThresholdCents) * 100);

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!codeInput.trim()) return;
    setPromoLoading(true);
    setPromoError(null);
    try {
      const res = await fetch("/api/promo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: codeInput.trim(), subtotalCents: subtotal })
      });
      const data = await res.json();
      if (!res.ok) {
        setPromoError(data.error || "Invalid promo code");
      } else {
        applyPromo(data.promo);
        setCodeInput("");
      }
    } catch {
      setPromoError("Could not validate code");
    } finally {
      setPromoLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-[rgb(5_9_26/0.5)] backdrop-blur-md"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            aria-label="Shopping bag"
            className="relative z-10 flex h-full w-full max-w-md flex-col glass-strong sm:rounded-l-panel"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border px-6 py-5">
              <h2 className="font-display text-2xl text-ink">
                Your <em>Bag</em>
              </h2>
              <button
                onClick={closeDrawer}
                aria-label="Close bag"
                className="rounded-full p-2 text-muted hover:bg-white/50 dark:hover:bg-white/10 hover:text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Free Shipping Progress */}
            <div className="border-b border-border glass-surface px-6 py-3.5">
              <div className="flex items-center gap-2 text-xs text-ink">
                <Truck className="h-4 w-4 text-accent shrink-0" />
                {remaining === 0 ? (
                  <span>You unlocked <strong>complimentary express-insured shipping</strong>.</span>
                ) : (
                  <span>Add <strong>{formatPrice(remaining)}</strong> more for free insured shipping.</span>
                )}
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-alt">
                <div
                  className="h-full rounded-full bg-accent transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Items */}
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 sm:px-6 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <p className="font-display text-2xl text-ink">Your bag is empty</p>
                  <p className="mt-2 text-sm text-muted">Explore precision laptops, phones, and studio audio.</p>
                  <Link href="/shop" onClick={closeDrawer} className="mt-6">
                    <Button>Browse Hardware</Button>
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-border">
                  {items.map((item) => (
                    <li key={item.variantId} className="flex gap-4 py-4">
                      <Link
                        href={`/product/${item.slug}`}
                        onClick={closeDrawer}
                        className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-surface-alt"
                      >
                        <Image src={item.image} alt={item.name} fill className="object-cover" sizes="80px" />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div>
                          <div className="flex justify-between gap-2">
                            <Link
                              href={`/product/${item.slug}`}
                              onClick={closeDrawer}
                              className="text-sm font-medium text-ink hover:text-accent"
                            >
                              {item.name}
                            </Link>
                            <span className="text-sm font-semibold text-ink">
                              {formatPrice(item.priceCents * item.quantity)}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-muted">{item.variantLabel}</p>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-full border border-border glass-surface">
                            <button
                              onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                              aria-label="Decrease quantity"
                              className="p-2.5 sm:p-1.5 text-muted hover:text-ink"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="px-2.5 text-xs font-medium tabular-nums">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                              aria-label="Increase quantity"
                              className="p-2.5 sm:p-1.5 text-muted hover:text-ink"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <button
                            onClick={() => removeItem(item.variantId)}
                            aria-label="Remove item"
                            className="text-muted hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-border glass-surface p-6 space-y-4">
                <form onSubmit={handleApplyPromo} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted" />
                    <input
                      value={codeInput}
                      onChange={(e) => setCodeInput(e.target.value)}
                      placeholder="Promo code (e.g. VOLTA10)"
                      className="h-10 w-full rounded-full border border-border bg-white/50 dark:bg-white/[0.06] backdrop-blur-md pl-9 pr-4 text-xs text-ink placeholder:text-muted focus:border-accent focus:outline-none"
                    />
                  </div>
                  <Button type="submit" size="sm" variant="secondary" loading={promoLoading}>
                    Apply
                  </Button>
                </form>

                {promoError && <p className="text-xs text-red-600">{promoError}</p>}
                {promo && (
                  <div className="flex items-center justify-between rounded-xl bg-accent/10 px-3 py-2 text-xs text-accent">
                    <span>Code <strong>{promo.code}</strong> applied</span>
                    <button onClick={() => applyPromo(null)} className="underline">Remove</button>
                  </div>
                )}

                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-muted">
                    <span>Subtotal</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-accent font-medium">
                      <span>Discount</span>
                      <span>-{formatPrice(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-semibold text-ink pt-1">
                    <span>Estimated Total</span>
                    <span>{formatPrice(subtotal - discount)}</span>
                  </div>
                </div>

                <Link href="/checkout" onClick={closeDrawer} className="block">
                  <Button className="w-full" size="lg">
                    Proceed to Checkout <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
