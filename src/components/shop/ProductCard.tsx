"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Plus, Star, Scale } from "lucide-react";
import { ProductDTO } from "@/types";
import { formatBadgeLabel, formatPrice, formatVariantLabel } from "@/lib/utils";
import { useCartStore } from "@/store/useCartStore";
import { useCompareStore } from "@/store/useCompareStore";
import { Badge } from "@/components/ui/Badge";

export function ProductCard({ product }: { product: ProductDTO }) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [hovered, setHovered] = useState(false);
  const addItem = useCartStore((s) => s.addItem);
  const { products: compareList, toggleProduct } = useCompareStore();

  const variant = product.variants[selectedIdx] || product.variants[0];
  const badgeLabel = formatBadgeLabel(product.badge);
  const isCompared = compareList.some((p) => p.id === product.id);

  const activeImage =
    hovered && product.images[1]
      ? product.images[1]
      : variant?.image || product.images[0];

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!variant || variant.stock <= 0) return;
    addItem({
      variantId: variant.id,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      variantLabel: formatVariantLabel(variant),
      priceCents: variant.priceCents,
      image: variant.image || product.images[0],
      maxStock: variant.stock
    });
  };

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group flex flex-col rounded-card border border-white/60 dark:border-white/15 glass-surface p-4 shadow-soft transition-shadow hover:shadow-glass"
    >
      <Link href={`/product/${product.slug}`} className="relative block aspect-[4/3] overflow-hidden rounded-2xl bg-surface-alt">
        <Image
          src={activeImage}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 85vw, 33vw"
          className="object-contain transition-transform duration-500 group-hover:scale-105"
        />

        {badgeLabel && (
          <div className="absolute left-3 top-3">
            <Badge variant={product.badge === "NEW" ? "accent" : "default"}>{badgeLabel}</Badge>
          </div>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            toggleProduct(product);
          }}
          aria-label="Toggle compare"
          className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition-colors ${
            isCompared ? "bg-accent text-white" : "glass-surface text-ink hover:bg-white/50 dark:hover:bg-white/10"
          }`}
        >
          <Scale className="h-3.5 w-3.5" />
        </button>
      </Link>

      <div className="mt-4 flex flex-1 flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-xs text-muted">
            <span className="font-medium">{product.brand}</span>
            {product.reviewCount > 0 && <span className="inline-flex items-center gap-1 text-ink font-medium">
              <Star className="h-3 w-3 fill-accent text-accent" />
              {product.ratingAvg.toFixed(1)}
            </span>}
          </div>

          <Link href={`/product/${product.slug}`} className="mt-1 block">
            <h3 className="text-lg font-medium text-ink group-hover:text-accent transition-colors">
              {product.name}
            </h3>
          </Link>

          <p className="mt-1 line-clamp-1 text-xs text-muted">{product.shortSpecs}</p>

          {/* Swatches */}
          {product.variants.length > 1 && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {product.variants.map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  title={formatVariantLabel(v)}
                  aria-label={`Select ${formatVariantLabel(v)}`}
                  className={`h-4 w-4 rounded-full border transition-transform ${
                    idx === selectedIdx
                      ? "scale-110 ring-2 ring-accent ring-offset-2 ring-offset-surface border-ink/40"
                      : "border-ink/20 hover:scale-105"
                  }`}
                  style={{ backgroundColor: v.colorHex }}
                />
              ))}
              {variant?.storage && (
                <span className="ml-1.5 text-[11px] text-muted">{variant.storage}</span>
              )}
            </div>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-border/60 pt-3.5">
          <div>
            <span className="text-base font-semibold text-ink">
              {variant ? formatPrice(variant.priceCents) : "Price pending"}
            </span>
          </div>

          {variant ? <button
            type="button"
            onClick={handleQuickAdd}
            disabled={!variant || variant.stock <= 0}
            className="inline-flex items-center gap-1.5 rounded-full btn-glow px-4 py-2 text-xs font-medium text-white transition-colors hover:brightness-110 disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" />
            {variant && variant.stock > 0 ? "Cart" : "Sold out"}
          </button> : <Link href={`/product/${product.slug}`} className="rounded-full btn-glow px-4 py-2 text-xs font-medium text-white">View specs</Link>}
        </div>
      </div>
    </motion.article>
  );
}
