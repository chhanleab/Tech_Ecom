"use client";

import Link from "next/link";
import { X, Scale } from "lucide-react";
import { useCompareStore } from "@/store/useCompareStore";
import { Button } from "@/components/ui/Button";

export function CompareBar() {
  const { products, removeProduct, clearCompare } = useCompareStore();
  if (products.length === 0) return null;

  return (
    <div className="fixed bottom-4 left-1/2 z-30 -translate-x-1/2 w-[92%] max-w-3xl rounded-full border border-border bg-surface/95 px-5 py-3 shadow-glass backdrop-blur-xl">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <Scale className="h-4 w-4 text-accent shrink-0" />
          <span className="text-xs font-medium text-muted shrink-0">Compare ({products.length}/4):</span>
          {products.map((p) => (
            <span
              key={p.id}
              className="inline-flex items-center gap-1.5 rounded-full bg-surface-alt px-3 py-1 text-xs font-medium text-ink shrink-0"
            >
              {p.name}
              <button onClick={() => removeProduct(p.id)} aria-label={`Remove ${p.name}`}>
                <X className="h-3 w-3 text-muted hover:text-ink" />
              </button>
            </span>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button onClick={clearCompare} className="text-xs text-muted hover:text-ink">
            Clear
          </button>
          <Link href="/compare">
            <Button size="sm">Compare Now</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
