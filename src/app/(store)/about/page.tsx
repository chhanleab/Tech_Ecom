import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

export const metadata = {
  title: "Design Philosophy",
  description: "How ThyNet curates and engineers enduring consumer hardware."
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 pt-32 pb-24">
      <span className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Studio Manifesto</span>
      <h1 className="mt-3 font-serif text-4xl sm:text-6xl text-ink leading-[1.08]">
        Architecture for the <em>Desktop</em> &amp; Pocket.
      </h1>
      <p className="mt-6 text-lg leading-relaxed text-muted">
        ThyNet was founded on a simple conviction: modern consumer electronics have grown loud, disposable, and visually cluttered. We curate and engineer hardware defined by honest materials—bead-blasted aluminum, grade-5 titanium, acoustic wool, and sapphire glass.
      </p>

      <div className="relative mt-12 aspect-[16/9] overflow-hidden rounded-panel bg-surface-alt">
        <Image
          src="https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=1800&q=85"
          alt="ThyNet hardware design studio"
          fill
          className="object-cover"
        />
      </div>

      <div className="mt-16 grid grid-cols-1 gap-10 sm:grid-cols-3">
        <div>
          <h2 className="font-serif text-2xl text-ink">01. Thermal Silence</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Sustained throughput without fan whine. Every workstation and dock in our catalog is benchmarked in an anechoic chamber.
          </p>
        </div>
        <div>
          <h2 className="font-serif text-2xl text-ink">02. Serviceable Longevity</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Standardized Torx fasteners, modular batteries, and open-standard USB-C / Thunderbolt 5 power delivery.
          </p>
        </div>
        <div>
          <h2 className="font-serif text-2xl text-ink">03. Reference Calibration</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Factory Delta-E &lt; 1 displays and neutral acoustic frequency curves out of the box—no artificial saturation.
          </p>
        </div>
      </div>

      <div className="mt-16">
        <Link href="/shop">
          <Button size="lg">Explore the Collection</Button>
        </Link>
      </div>
    </div>
  );
}
