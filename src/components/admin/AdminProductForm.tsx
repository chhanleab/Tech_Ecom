"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";

interface CategoryOption {
  id: string;
  name: string;
}

interface InitialProduct {
  id: string;
  name: string;
  slug: string;
  brand: string;
  tagline: string;
  description: string;
  shortSpecs: string;
  badge: string;
  featured: boolean;
  categoryId: string;
  images: string[];
  specs: Record<string, string>;
  variants: {
    id?: string;
    sku: string;
    colorName: string;
    colorHex: string;
    storage: string | null;
    ram: string | null;
    priceCents: number;
    stock: number;
  }[];
}

export function AdminProductForm({
  categories,
  initialProduct
}: {
  categories: CategoryOption[];
  initialProduct?: InitialProduct;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState(initialProduct?.name || "");
  const [slug, setSlug] = useState(initialProduct?.slug || "");
  const [brand, setBrand] = useState(initialProduct?.brand || "ThyNet");
  const [tagline, setTagline] = useState(initialProduct?.tagline || "");
  const [description, setDescription] = useState(initialProduct?.description || "");
  const [shortSpecs, setShortSpecs] = useState(initialProduct?.shortSpecs || "");
  const [badge, setBadge] = useState(initialProduct?.badge || "NEW");
  const [categoryId, setCategoryId] = useState(initialProduct?.categoryId || categories[0]?.id || "");
  const [imageUrl, setImageUrl] = useState(
    initialProduct?.images[0] || "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1200&q=85"
  );
  const [variants, setVariants] = useState(
    initialProduct?.variants || [
      { sku: "VLT-NEW-001", colorName: "Obsidian", colorHex: "#18181B", storage: "512GB", ram: "16GB", priceCents: 149900, stock: 15 }
    ]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const payload = {
      name,
      slug,
      brand,
      tagline,
      description,
      shortSpecs,
      badge,
      featured: initialProduct?.featured || false,
      categoryId,
      images: [imageUrl],
      specs: initialProduct?.specs || { Architecture: "Custom Silicon", Warranty: "2 Years" },
      variants
    };

    const url = initialProduct ? `/api/admin/products/${initialProduct.id}` : "/api/admin/products";
    const method = initialProduct ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Failed to save product");
      setLoading(false);
      return;
    }

    router.push("/admin/products");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-6 rounded-panel border border-border glass-surface p-8">
      <h2 className="font-display text-2xl text-ink">{initialProduct ? "Edit Device" : "Create Device"}</h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-muted mb-1">Product Name</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} className="h-10 w-full rounded-xl border border-border bg-white/50 dark:bg-white/[0.06] backdrop-blur-md px-3 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-muted mb-1">URL Slug</label>
          <input required value={slug} onChange={(e) => setSlug(e.target.value)} className="h-10 w-full rounded-xl border border-border bg-white/50 dark:bg-white/[0.06] backdrop-blur-md px-3 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-muted mb-1">Brand</label>
          <input required value={brand} onChange={(e) => setBrand(e.target.value)} className="h-10 w-full rounded-xl border border-border bg-white/50 dark:bg-white/[0.06] backdrop-blur-md px-3 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-muted mb-1">Category</label>
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="h-10 w-full rounded-xl border border-border bg-white/50 dark:bg-white/[0.06] backdrop-blur-md px-3 text-sm">
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-muted mb-1">Tagline</label>
        <input required value={tagline} onChange={(e) => setTagline(e.target.value)} className="h-10 w-full rounded-xl border border-border bg-white/50 dark:bg-white/[0.06] backdrop-blur-md px-3 text-sm" />
      </div>

      <div>
        <label className="block text-xs font-medium text-muted mb-1">Short Spec Line</label>
        <input required value={shortSpecs} onChange={(e) => setShortSpecs(e.target.value)} className="h-10 w-full rounded-xl border border-border bg-white/50 dark:bg-white/[0.06] backdrop-blur-md px-3 text-sm" />
      </div>

      <div>
        <label className="block text-xs font-medium text-muted mb-1">Description</label>
        <textarea required rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-xl border border-border bg-white/50 dark:bg-white/[0.06] backdrop-blur-md p-3 text-sm" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-muted mb-1">Primary Image URL</label>
          <input required value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="h-10 w-full rounded-xl border border-border bg-white/50 dark:bg-white/[0.06] backdrop-blur-md px-3 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-muted mb-1">Badge</label>
          <select value={badge} onChange={(e) => setBadge(e.target.value)} className="h-10 w-full rounded-xl border border-border bg-white/50 dark:bg-white/[0.06] backdrop-blur-md px-3 text-sm">
            <option value="NONE">None</option>
            <option value="NEW">New</option>
            <option value="BESTSELLER">Bestseller</option>
            <option value="CUSTOMER_FAVORITE">Customer Favorite</option>
          </select>
        </div>
      </div>

      {/* Variants */}
      <div className="space-y-3 border-t border-border pt-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-ink">Variants &amp; Stock</h3>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() =>
              setVariants([
                ...variants,
                { sku: `VLT-${Date.now()}`, colorName: "Silver", colorHex: "#D4D4D8", storage: "1TB", ram: "32GB", priceCents: 179900, stock: 10 }
              ])
            }
          >
            + Add Variant
          </Button>
        </div>

        {variants.map((v, idx) => (
          <div key={idx} className="grid grid-cols-2 gap-3 rounded-2xl border border-border bg-white/50 dark:bg-white/[0.06] backdrop-blur-md p-4 sm:grid-cols-5">
            <input
              placeholder="SKU"
              value={v.sku}
              onChange={(e) => {
                const next = [...variants];
                next[idx].sku = e.target.value;
                setVariants(next);
              }}
              className="h-9 rounded-lg border border-border glass-surface px-2.5 text-xs"
            />
            <input
              placeholder="Color"
              value={v.colorName}
              onChange={(e) => {
                const next = [...variants];
                next[idx].colorName = e.target.value;
                setVariants(next);
              }}
              className="h-9 rounded-lg border border-border glass-surface px-2.5 text-xs"
            />
            <input
              placeholder="Storage"
              value={v.storage || ""}
              onChange={(e) => {
                const next = [...variants];
                next[idx].storage = e.target.value || null;
                setVariants(next);
              }}
              className="h-9 rounded-lg border border-border glass-surface px-2.5 text-xs"
            />
            <input
              type="number"
              placeholder="Price (cents)"
              value={v.priceCents}
              onChange={(e) => {
                const next = [...variants];
                next[idx].priceCents = Number(e.target.value);
                setVariants(next);
              }}
              className="h-9 rounded-lg border border-border glass-surface px-2.5 text-xs"
            />
            <input
              type="number"
              placeholder="Stock"
              value={v.stock}
              onChange={(e) => {
                const next = [...variants];
                next[idx].stock = Number(e.target.value);
                setVariants(next);
              }}
              className="h-9 rounded-lg border border-border glass-surface px-2.5 text-xs"
            />
          </div>
        ))}
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}

      <Button type="submit" loading={loading}>
        Save Hardware
      </Button>
    </form>
  );
}
