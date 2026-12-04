"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductDTO } from "@/types";
import { ProductCard } from "@/components/shop/ProductCard";

export function BestsellersCarousel({ products }: { products: ProductDTO[] }) {
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollBy = (offset: number) => {
    trackRef.current?.scrollBy({ left: offset, behavior: "smooth" });
  };

  return (
    <section className="mx-auto max-w-7xl px-6 py-24">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Curated Selection</span>
          <h2 className="mt-2 font-serif text-3xl sm:text-5xl text-ink">
            Studio icons, bestselling <em>Gear</em>
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollBy(-380)}
            aria-label="Scroll left"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface text-ink transition-colors hover:border-ink"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(380)}
            aria-label="Scroll right"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface text-ink transition-colors hover:border-ink"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        className="mt-10 flex gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar pb-4"
      >
        {products.map((product) => (
          <div key={product.id} className="w-[84vw] sm:w-[340px] shrink-0 snap-start">
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </section>
  );
}
