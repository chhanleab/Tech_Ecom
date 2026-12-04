"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CartItem } from "@/types";
import { BRAND } from "@/config/brand";

export interface AppliedPromo {
  code: string;
  discountPercent: number | null;
  discountCents: number | null;
  minOrderCents: number;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  promo: AppliedPromo | null;
  toastMessage: string | null;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeItem: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  applyPromo: (promo: AppliedPromo | null) => void;
  clearCart: () => void;
  clearToast: () => void;
  getSubtotalCents: () => number;
  getDiscountCents: () => number;
  getFreeShippingRemainingCents: () => number;
  getItemCount: () => number;
}

let toastTimer: ReturnType<typeof setTimeout> | null = null;

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      promo: null,
      toastMessage: null,

      openDrawer: () => set({ isOpen: true }),
      closeDrawer: () => set({ isOpen: false }),

      addItem: (item, quantity = 1) => {
        set((state) => {
          const existing = state.items.find((i) => i.variantId === item.variantId);
          let nextItems: CartItem[];
          if (existing) {
            nextItems = state.items.map((i) =>
              i.variantId === item.variantId
                ? { ...i, quantity: Math.min(i.maxStock, i.quantity + quantity) }
                : i
            );
          } else {
            nextItems = [
              ...state.items,
              { ...item, quantity: Math.min(item.maxStock, Math.max(1, quantity)) }
            ];
          }
          return {
            items: nextItems,
            toastMessage: `Added ${item.name} to your bag`
          };
        });

        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
          set({ toastMessage: null });
        }, 3600);
      },

      removeItem: (variantId) =>
        set((state) => ({
          items: state.items.filter((i) => i.variantId !== variantId)
        })),

      updateQuantity: (variantId, quantity) =>
        set((state) => {
          if (quantity <= 0) {
            return { items: state.items.filter((i) => i.variantId !== variantId) };
          }
          return {
            items: state.items.map((i) =>
              i.variantId === variantId
                ? { ...i, quantity: Math.min(i.maxStock, quantity) }
                : i
            )
          };
        }),

      applyPromo: (promo) => set({ promo }),
      clearCart: () => set({ items: [], promo: null }),
      clearToast: () => set({ toastMessage: null }),

      getSubtotalCents: () =>
        get().items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0),

      getDiscountCents: () => {
        const subtotal = get().getSubtotalCents();
        const promo = get().promo;
        if (!promo || subtotal < promo.minOrderCents) return 0;
        if (promo.discountPercent) {
          return Math.round((subtotal * promo.discountPercent) / 100);
        }
        if (promo.discountCents) {
          return Math.min(promo.discountCents, subtotal);
        }
        return 0;
      },

      getFreeShippingRemainingCents: () => {
        const net = get().getSubtotalCents() - get().getDiscountCents();
        return Math.max(0, BRAND.freeShippingThresholdCents - net);
      },

      getItemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0)
    }),
    {
      name: "volta-cart-storage",
      partialize: (state) => ({ items: state.items, promo: state.promo })
    }
  )
);
