"use client";

import { useState } from "react";
import Image from "next/image";
import { ShoppingBag, Check, Scale, ShieldCheck, Truck, Star } from "lucide-react";
import { ProductDTO } from "@/types";
import { formatBadgeLabel, formatPrice, formatVariantLabel } from "@/lib/utils";
import { useCartStore } from "@/store/useCartStore";
import { useCompareStore } from "@/store/useCompareStore";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export function ProductDetailClient({ product }: { product: ProductDTO }) {
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);

  const addItem = useCartStore((s) => s.addItem);
  const { products: compareList, toggleProduct } = useCompareStore();

  const variant = product.variants[selectedVariantIdx] || product.variants[0];
  const badgeLabel = formatBadgeLabel(product.badge);
  const isCompared = compareList.some((p) => p.id === product.id);
  const displayImages = product.images;

  const handleAddToCart = () => {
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
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
      {/* Gallery with Click-to-Zoom */}
      <div className="space-y-4 lg:col-span-7">
        <div
          onClick={() => setZoomed(!zoomed)}
          className="relative aspect-[4/3] cursor-zoom-in overflow-hidden rounded-panel border border-border bg-surface-alt"
        >
          <Image
            src={displayImages[activeImageIdx] || product.images[0]}
            alt={product.name}
            fill
            priority
            className={`object-cover transition-transform duration-500 ${zoomed ? "scale-150 cursor-zoom-out" : "scale-100"}`}
          />
          {badgeLabel && (
            <div className="absolute left-5 top-5">
              <Badge variant={product.badge === "NEW" ? "accent" : "default"}>{badgeLabel}</Badge>
            </div>
          )}
        </div>

        {displayImages.length > 1 && (
          <div className="flex gap-3">
            {displayImages.map((img, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setActiveImageIdx(idx);
                  setZoomed(false);
                }}
                className={`relative h-20 w-24 overflow-hidden rounded-2xl border-2 transition-all ${
                  idx === activeImageIdx ? "border-accent" : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                <Image src={img} alt="" fill className="object-cover" sizes="96px" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Configuration & Purchase */}
      <div className="lg:col-span-5">
        <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-muted">
          <span>{product.brand} · {product.category.name}</span>
          <span className="inline-flex items-center gap-1 text-ink font-semibold">
            <Star className="h-3.5 w-3.5 fill-accent text-accent" />
            {product.ratingAvg.toFixed(1)} ({product.reviewCount})
          </span>
        </div>

        <h1 className="mt-3 font-display text-4xl sm:text-5xl text-ink">{product.name}</h1>
        <p className="mt-3 text-base text-muted leading-relaxed">{product.tagline}</p>

        <div className="mt-6 flex items-baseline gap-3">
          <span className="text-3xl font-semibold text-ink">
            {variant ? formatPrice(variant.priceCents) : ""}
          </span>
          {variant && variant.stock > 0 ? (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <Check className="h-3.5 w-3.5" /> In stock ({variant.stock} ready to ship)
            </span>
          ) : (
            <span className="text-xs font-medium text-red-600">Out of stock</span>
          )}
        </div>

        {/* Variant Selector */}
        <div className="mt-8 space-y-4 border-t border-border pt-6">
          <div className="text-xs font-semibold uppercase tracking-wider text-ink">
            Configuration: <span className="text-muted font-normal">{variant ? formatVariantLabel(variant) : ""}</span>
          </div>
          <div className="grid grid-cols-1 gap-2.5">
            {product.variants.map((v, idx) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setSelectedVariantIdx(idx)}
                className={`flex items-center justify-between rounded-2xl border p-4 text-left transition-all ${
                  idx === selectedVariantIdx
                    ? "border-accent bg-accent/5 ring-1 ring-accent"
                    : "border-border glass-surface hover:border-accent/40"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className="h-5 w-5 rounded-full border border-ink/20 shrink-0"
                    style={{ backgroundColor: v.colorHex }}
                  />
                  <div>
                    <div className="text-sm font-medium text-ink">{formatVariantLabel(v)}</div>
                    <div className="text-xs text-muted">SKU: {v.sku}</div>
                  </div>
                </div>
                <div className="text-sm font-semibold text-ink">{formatPrice(v.priceCents)}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 flex gap-3">
          <Button
            size="lg"
            onClick={handleAddToCart}
            disabled={!variant || variant.stock <= 0}
            className="flex-1"
          >
            <ShoppingBag className="h-4 w-4" />
            {variant && variant.stock > 0 ? "Add to Bag" : "Out of Stock"}
          </Button>
          <Button
            size="lg"
            variant={isCompared ? "secondary" : "outline"}
            onClick={() => toggleProduct(product)}
            aria-label="Compare product"
          >
            <Scale className="h-4 w-4" />
          </Button>
        </div>

        <p className="mt-6 text-sm leading-relaxed text-muted">{product.description}</p>

        <div className="mt-8 grid grid-cols-2 gap-4 rounded-2xl border border-border glass-surface p-4 text-xs text-muted">
          <div className="flex items-center gap-2.5">
            <Truck className="h-4 w-4 text-accent shrink-0" />
            <span>Free insured courier over $150</span>
          </div>
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-4 w-4 text-accent shrink-0" />
            <span>2-year ThyNet Care warranty</span>
          </div>
        </div>
      </div>
    </div>
  );
}
