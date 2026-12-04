import Link from "next/link";
import { Scale, Check } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function CompareTeaser() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-16">
      <div className="rounded-panel border border-border bg-surface p-8 sm:p-14 shadow-soft">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              <Scale className="h-3.5 w-3.5" /> Side-by-Side Matrix
            </span>
            <h2 className="mt-3 font-serif text-3xl sm:text-5xl text-ink">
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

          <div className="overflow-hidden rounded-2xl border border-border bg-bg p-6">
            <div className="grid grid-cols-3 gap-4 border-b border-border pb-4 text-xs font-semibold uppercase tracking-wider text-muted">
              <div>Metric</div>
              <div className="text-ink">AetherBook Pro 16</div>
              <div className="text-ink">AetherBook Air 14</div>
            </div>
            <div className="divide-y divide-border text-sm">
              <div className="grid grid-cols-3 gap-4 py-3.5">
                <span className="text-muted">Display</span>
                <span className="font-medium text-ink">16.2&quot; 120Hz OLED</span>
                <span className="font-medium text-ink">14.2&quot; Liquid Retina</span>
              </div>
              <div className="grid grid-cols-3 gap-4 py-3.5">
                <span className="text-muted">Acoustics</span>
                <span className="font-medium text-ink">Dual-fan studio</span>
                <span className="inline-flex items-center gap-1 font-medium text-accent">
                  <Check className="h-3.5 w-3.5" /> Fanless 0dB
                </span>
              </div>
              <div className="grid grid-cols-3 gap-4 py-3.5">
                <span className="text-muted">Mass</span>
                <span className="font-medium text-ink">2.14 kg</span>
                <span className="font-medium text-ink">1.18 kg</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
