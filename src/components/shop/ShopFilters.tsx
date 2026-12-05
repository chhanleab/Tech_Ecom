"use client";

import { useState, type ReactNode } from "react";
import { SlidersHorizontal } from "lucide-react";

export function ShopFilters({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <aside className="min-w-0 lg:col-span-3">
      <button type="button" aria-expanded={open} aria-controls="catalog-filters"
        onClick={() => setOpen(!open)}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-sm font-medium lg:hidden">
        <SlidersHorizontal size={16} /> Filters
      </button>
      <div id="catalog-filters" className={`${open ? "block" : "hidden"} mt-4 space-y-6 lg:mt-0 lg:block lg:space-y-8`}>
        {children}
      </div>
    </aside>
  );
}
