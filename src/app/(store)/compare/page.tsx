"use client";

import { SpecValue } from "@/components/product/SpecValue";
import Link from "next/link";
import Image from "next/image";
import { X, ArrowLeft } from "lucide-react";
import { useCompareStore } from "@/store/useCompareStore";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

export default function ComparePage() {
  const { products, removeProduct, clearCompare } = useCompareStore();

  const allSpecKeys = Array.from(
    new Set(products.flatMap((p) => Object.keys(p.specs || {})))
  );

  return (
    <div className="mx-auto max-w-7xl px-6 pt-32 pb-24">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-8">
        <div>
          <Link href="/shop" className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-ink">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Catalog
          </Link>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl text-ink">
            Side-by-Side <em>Comparison</em>
          </h1>
        </div>
        {products.length > 0 && (
          <Button variant="outline" size="sm" onClick={clearCompare}>
            Clear All
          </Button>
        )}
      </div>

      {products.length === 0 ? (
        <div className="mt-12 rounded-panel border border-border glass-surface p-16 text-center">
          <h2 className="font-display text-2xl text-ink">No devices pinned for comparison</h2>
          <p className="mt-2 text-sm text-muted">
            Click the scale icon on any product card in the catalog to pin up to 4 devices here.
          </p>
          <Link href="/shop" className="mt-6 inline-block">
            <Button>Browse Hardware</Button>
          </Link>
        </div>
      ) : (
        <div className="mt-10 overflow-x-auto rounded-panel border border-border glass-surface">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead>
              <tr className="border-b border-border">
                <th className="w-48 p-6 text-xs font-semibold uppercase tracking-wider text-muted">Device</th>
                {products.map((product) => (
                  <th key={product.id} className="p-6 align-top">
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-surface-alt">
                      <Image src={product.images[0]} alt={product.name} fill className="object-cover" />
                      <button
                        onClick={() => removeProduct(product.id)}
                        aria-label="Remove from compare"
                        className="absolute right-2 top-2 rounded-full glass-surface p-1.5 text-ink hover:bg-white/50 dark:hover:bg-white/10"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="mt-4 text-xs uppercase tracking-wider text-muted">{product.brand}</div>
                    <Link href={`/product/${product.slug}`} className="mt-1 block font-display text-xl text-ink hover:text-accent">
                      {product.name}
                    </Link>
                    <div className="mt-1 text-sm font-semibold text-accent">
                      {product.variants[0] ? `From ${formatPrice(product.variants[0].priceCents)}` : "Price pending"}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-sm">
              <tr>
                <td className="p-6 font-medium text-muted">Summary</td>
                {products.map((p) => (
                  <td key={p.id} className="p-6 text-ink">{p.shortSpecs}</td>
                ))}
              </tr>
              {allSpecKeys.map((key) => (
                <tr key={key}>
                  <td className="p-6 font-medium text-muted">{key}</td>
                  {products.map((p) => (
                    <td key={p.id} className="p-6 text-ink"><SpecValue label={key} value={p.specs[key] || "—"} /></td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
