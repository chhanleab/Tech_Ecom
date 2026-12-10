import Link from "next/link";
import { Scale } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function CompareTeaser({ products }: { products: { name: string; shortSpecs: string; brand: string }[] }) {
  const pair = products.slice(0, 2);
  if (pair.length < 2) return null;
  return (
    <section className="mx-auto max-w-7xl px-6 py-16">
      <div className="rounded-panel border border-border glass-surface p-8 sm:p-14 shadow-soft">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-2 chip">
              <Scale className="h-3.5 w-3.5" /> Side-by-Side Matrix
            </span>
            <h2 className="mt-3 font-display text-3xl sm:text-5xl text-ink">
              Decide with <em>Clarity</em>
            </h2>
            <p className="mt-4 text-base text-muted leading-relaxed">
              Pin up to four workstations, phones, or acoustic monitors side by side to inspect thermal envelopes, display color gamuts, and battery endurance.
            </p>
            <div className="mt-7">
              <Link href="/compare">
                <Button size="lg">Open Spec Matrix</Button>
              </Link>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-border bg-white/50 dark:bg-white/[0.06] backdrop-blur-md p-6">
            <div className="grid grid-cols-3 gap-4 border-b border-border pb-4 text-xs font-semibold uppercase tracking-wider text-muted">
              <div>Metric</div>
              {pair.map(product => <div key={product.name} className="text-ink">{product.name}</div>)}
            </div>
            <div className="divide-y divide-border text-sm">
              <div className="grid grid-cols-3 gap-4 py-3.5">
                <span className="text-muted">Brand</span>
                {pair.map(product => <span key={product.name}>{product.brand}</span>)}
              </div>
              <div className="grid grid-cols-3 gap-4 py-3.5">
                <span className="text-muted">Specifications</span>
                {pair.map(product => <span key={product.name}>{product.shortSpecs}</span>)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
