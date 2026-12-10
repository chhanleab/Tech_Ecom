"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { ProductDTO } from "@/types";

interface CompareState {
  products: ProductDTO[];
  toggleProduct: (product: ProductDTO) => void;
  removeProduct: (productId: string) => void;
  clearCompare: () => void;
}

export const useCompareStore = create<CompareState>()(
  persist(
    (set) => ({
      products: [],
      toggleProduct: (product) =>
        set((state) => {
          const exists = state.products.some((p) => p.id === product.id);
          if (exists) {
            return { products: state.products.filter((p) => p.id !== product.id) };
          }
          if (state.products.length >= 4) {
            return { products: [...state.products.slice(1), product] };
          }
          return { products: [...state.products, product] };
        }),
      removeProduct: (productId) =>
        set((state) => ({
          products: state.products.filter((p) => p.id !== productId)
        })),
      clearCompare: () => set({ products: [] })
    }),
    { name: "thynet-inventory-comparisons" }
  )
);
