"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Search, ShoppingBag, User, Menu, X } from "lucide-react";
import { BRAND } from "@/config/brand";
import { useCartStore } from "@/store/useCartStore";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { SearchModal } from "./SearchModal";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/shop?badge=BESTSELLER", label: "Bestsellers" },
  { href: "/compare", label: "Collections" },
  { href: "/about", label: "About" }
];

export function FloatingNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const openDrawer = useCartStore((s) => s.openDrawer);
  const itemCount = useCartStore((s) => s.getItemCount());

  useEffect(() => {
    setMounted(true);
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header className="fixed top-4 inset-x-0 z-40 px-4 sm:px-6 pointer-events-none">
        <nav
          aria-label="Primary navigation"
          className={cn(
            "pointer-events-auto mx-auto flex h-14 max-w-6xl items-center justify-between rounded-full px-4 sm:px-6 transition-all duration-300",
            scrolled
              ? "bg-surface/80 backdrop-blur-xl border border-border/80 shadow-glass"
              : "bg-surface/65 backdrop-blur-md border border-border/40"
          )}
        >
          {/* Left Links */}
          <div className="hidden md:flex items-center gap-6">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-ink/80 transition-colors hover:text-accent"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
            className="flex md:hidden h-9 w-9 items-center justify-center rounded-full text-ink hover:bg-surface-alt"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          {/* Center Wordmark */}
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-serif text-xl sm:text-2xl tracking-wide text-ink select-none"
          >
            <Image src="/thynet-logo.png" alt="" width={32} height={32} className="h-7 w-7 shrink-0 rounded-md sm:h-8 sm:w-8" />
            {BRAND.name}
          </Link>

          {/* Right Utilities */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search devices"
              className="flex h-9 w-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface-alt"
            >
              <Search className="h-4 w-4" />
            </button>

            <ThemeToggle />

            <Link
              href="/account"
              aria-label="Account"
              className="flex h-9 w-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface-alt"
            >
              <User className="h-4 w-4" />
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              aria-label="Open shopping bag"
              className="relative flex h-9 items-center gap-1.5 rounded-full bg-ink px-3.5 text-bg transition-colors hover:bg-accent hover:text-white"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="text-xs font-semibold tabular-nums">
                {mounted ? itemCount : 0}
              </span>
            </button>
          </div>
        </nav>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="pointer-events-auto mx-auto mt-2 max-w-6xl rounded-panel border border-border bg-surface/95 p-5 shadow-glass backdrop-blur-xl md:hidden">
            <div className="flex flex-col gap-3">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl px-3 py-2 text-base font-medium text-ink hover:bg-surface-alt"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
