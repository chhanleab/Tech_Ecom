import Link from "next/link";
import Image from "next/image";
import { BRAND } from "@/config/brand";

export function Footer() {
  return (
    <footer className="mx-auto mt-24 w-full max-w-[96rem] px-4 pb-4 sm:px-6"><div className="glass rounded-panel">
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-4">
          <div className="md:col-span-1">
            <Link href="/" className="inline-flex items-center gap-1.5 font-display text-xl sm:text-2xl font-semibold text-ink">
              <Image src="/thynet-logo.png" alt="" width={32} height={32} className="h-7 w-7 shrink-0 rounded-md sm:h-8 sm:w-8" />
              {BRAND.name}
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-muted">{BRAND.tagline}</p>
            <p className="mt-4 text-xs text-muted">Concierge: {BRAND.supportEmail}</p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-ink">Hardware</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li><Link href="/shop?category=laptops" className="hover:text-accent transition-colors">Laptops</Link></li>
              <li><Link href="/shop?category=phones" className="hover:text-accent transition-colors">Phones</Link></li>
              <li><Link href="/shop?category=audio" className="hover:text-accent transition-colors">Studio Audio</Link></li>
              <li><Link href="/shop?category=wearables" className="hover:text-accent transition-colors">Wearables</Link></li>
              <li><Link href="/shop?category=accessories" className="hover:text-accent transition-colors">Accessories</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-ink">Explore</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li><Link href="/shop?badge=BESTSELLER" className="hover:text-accent transition-colors">Bestsellers</Link></li>
              <li><Link href="/compare" className="hover:text-accent transition-colors">Spec Comparison</Link></li>
              <li><Link href="/about" className="hover:text-accent transition-colors">Design Philosophy</Link></li>
              <li><Link href="/account" className="hover:text-accent transition-colors">Member Account</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-ink">Assurance</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li>Complimentary shipping over $150</li>
              <li>30-day studio trial & returns</li>
              <li>2-year international hardware warranty</li>
              <li>Carbon-neutral courier delivery</li>
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 text-xs text-muted sm:flex-row">
          <p>© {new Date().getFullYear()} {BRAND.name} Hardware Inc. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="/about" className="hover:text-accent transition-colors">Privacy</Link>
            <Link href="/about" className="hover:text-accent transition-colors">Terms</Link>
            <Link href="/admin" className="hover:text-accent transition-colors">Admin Portal</Link>
          </div>
        </div>
      </div>
    </div></footer>
  );
}
