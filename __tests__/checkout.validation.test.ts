import { describe, it, expect } from "vitest";
import { checkoutRequestSchema, calculateOrderTotals } from "../src/lib/validators";

describe("Checkout Validation & Pricing Totals", () => {
  it("validates a well-formed guest checkout payload", () => {
    const res = checkoutRequestSchema.safeParse({
      items: [{ variantId: "var_abc123", quantity: 1 }],
      shippingAddress: {
        fullName: "Ada Lovelace",
        email: "ada@analytical.io",
        line1: "12 St James Square",
        city: "London",
        state: "LDN",
        postalCode: "SW1Y 4LB",
        country: "GB"
      },
      shippingMethod: "standard",
      promoCode: "VOLTA10"
    });
    expect(res.success).toBe(true);
  });

  it("rejects empty cart or invalid email", () => {
    const res = checkoutRequestSchema.safeParse({
      items: [],
      shippingAddress: {
        fullName: "Ada",
        email: "not-an-email",
        line1: "12 St James",
        city: "London",
        state: "LDN",
        postalCode: "SW1"
      },
      shippingMethod: "express"
    });
    expect(res.success).toBe(false);
  });

  it("applies free standard shipping over $150 after discount and charges $35 for express", () => {
    const freeStd = calculateOrderTotals({
      subtotalCents: 20000,
      shippingMethod: "standard",
      promo: { discountPercent: 10, discountCents: null, minOrderCents: 0 }
    });
    expect(freeStd.discountCents).toBe(2000);
    expect(freeStd.shippingCents).toBe(0);
    expect(freeStd.totalCents).toBe(18000);

    const paidStd = calculateOrderTotals({
      subtotalCents: 16000,
      shippingMethod: "standard",
      promo: { discountPercent: 10, discountCents: null, minOrderCents: 0 }
    });
    // $160 - 10% = $144 (< $150 threshold -> $15 standard shipping)
    expect(paidStd.shippingCents).toBe(1500);
    expect(paidStd.totalCents).toBe(15900);

    const express = calculateOrderTotals({
      subtotalCents: 30000,
      shippingMethod: "express",
      promo: null
    });
    expect(express.shippingCents).toBe(3500);
    expect(express.totalCents).toBe(33500);
  });
});
