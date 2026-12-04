"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { formatPrice } from "@/lib/utils";

interface SearchHit {
  id: string;
  name: string;
  slug: string;
  brand: string;
  shortSpecs: string;
  image: string;
  priceCents: number;
  category: string;
}

export function SearchModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchHit[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQuery("");
      setResults([]);
    }
  }, [open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) onClose();
      }
      if (e.key === "Escape" && open) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`, {
          signal: controller.signal
        });
        if (res.ok) {
          const data = await res.json();
          setResults(data.results || []);
          setActiveIndex(0);
        }
      } catch {
        // ignore abort
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(results.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter" && results[activeIndex]) {
      e.preventDefault();
      router.push(`/product/${results[activeIndex].slug}`);
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-ink/40 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -12 }}
            className="relative z-10 w-full max-w-2xl overflow-hidden rounded-panel border border-border bg-surface shadow-glass"
          >
            <div className="flex items-center gap-3 border-b border-border px-5 py-4">
              <Search className="h-5 w-5 text-muted" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search laptops, titanium phones, planar audio, accessories..."
                className="w-full bg-transparent text-base text-ink placeholder:text-muted focus:outline-none"
              />
              <button onClick={onClose} aria-label="Close search" className="rounded-full p-1 text-muted hover:text-ink">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-3">
              {loading && <div className="py-8 text-center text-sm text-muted">Searching catalog...</div>}
              {!loading && query.trim() && results.length === 0 && (
                <div className="py-10 text-center text-sm text-muted">No devices found for &ldquo;{query}&rdquo;.</div>
              )}
              {!query.trim() && (
                <div className="p-4 text-xs text-muted">
                  Popular searches: <span className="text-ink font-medium">AetherBook Pro</span>,{" "}
                  <span className="text-ink font-medium">Volta Phone 1</span>,{" "}
                  <span className="text-ink font-medium">Beryllium</span>,{" "}
                  <span className="text-ink font-medium">Thunderbolt 5</span>
                </div>
              )}
              {results.map((hit, idx) => (
                <button
                  key={hit.id}
                  onClick={() => {
                    router.push(`/product/${hit.slug}`);
                    onClose();
                  }}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`flex w-full items-center gap-4 rounded-2xl p-3 text-left transition-colors ${
                    idx === activeIndex ? "bg-surface-alt" : "hover:bg-surface-alt/60"
                  }`}
                >
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-surface-alt">
                    <Image src={hit.image} alt={hit.name} fill className="object-cover" sizes="56px" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs uppercase tracking-wider text-muted">{hit.brand}</span>
                      <span className="text-xs text-muted">· {hit.category}</span>
                    </div>
                    <div className="truncate font-medium text-ink">{hit.name}</div>
                    <div className="truncate text-xs text-muted">{hit.shortSpecs}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-ink">{formatPrice(hit.priceCents)}</div>
                    <ArrowUpRight className="ml-auto mt-1 h-3.5 w-3.5 text-muted" />
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
