import { describe, it, expect, beforeEach } from "vitest";
import { useCartStore } from "../src/store/useCartStore";

const sampleItem = {
  variantId: "var_1",
  productId: "prod_1",
  slug: "volta-acoustic-one",
  name: "Volta Acoustic One",
  variantLabel: "Warm Alabaster",
  priceCents: 10000, // $100
  image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e",
  maxStock: 5
};

describe("useCartStore", () => {
  beforeEach(() => {
    useCartStore.getState().clearCart();
  });

  it("adds items, enforces maxStock, and calculates subtotal", () => {
    const store = useCartStore.getState();
    store.addItem(sampleItem, 2);
    expect(useCartStore.getState().getItemCount()).toBe(2);
    expect(useCartStore.getState().getSubtotalCents()).toBe(20000);

    // Exceeding maxStock clamps to 5
    store.addItem(sampleItem, 10);
    expect(useCartStore.getState().getItemCount()).toBe(5);
  });

  it("calculates free-shipping remaining threshold and percentage promo discounts", () => {
    const store = useCartStore.getState();
    store.addItem(sampleItem, 1); // $100 (< $150 threshold)
    expect(useCartStore.getState().getFreeShippingRemainingCents()).toBe(5000);

    store.applyPromo({
      code: "VOLTA10",
      discountPercent: 10,
      discountCents: null,
      minOrderCents: 0
    });

    expect(useCartStore.getState().getDiscountCents()).toBe(1000); // $10 off
    expect(useCartStore.getState().getFreeShippingRemainingCents()).toBe(6000); // $150 - $90 = $60
  });
});
