"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SpecValue } from "@/components/product/SpecValue";
import { importPhone } from "@/lib/techapi";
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

  const [record, setRecord] = useState("");
  const [importing, setImporting] = useState(false);
  const [specs, setSpecs] = useState<Record<string, string>>(initialProduct?.specs || { Architecture: "Custom Silicon", Warranty: "2 Years" });
  const [imported, setImported] = useState(false);

  const loadPhone = async () => {
    setImporting(true);
    setError(null);
    try {
      const phone = await importPhone(record);
      setName(phone.name);
      setBrand(phone.brand);
      setSlug(`${phone.brand}-${phone.name}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, ""));
      setSpecs(phone.specs);
      setShortSpecs(phone.summary);
      setTagline(phone.summary);
      setDescription(`${phone.brand} ${phone.name}. ${phone.summary}.`);
      const phones = categories.find((category) => category.name.toLowerCase() === "phones");
      if (phones) setCategoryId(phones.id);
      setImported(true);
      setImageUrl("");
      setVariants([{ sku: "", colorName: "", colorHex: "#18181B", storage: null, ram: null, priceCents: 0, stock: 0 }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The phone could not be imported.");
    } finally {
      setImporting(false);
    }
  };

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
      specs,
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

      {!initialProduct && (
        <section className="space-y-2 rounded-xl border border-border p-4">
          <label htmlFor="phone-record" className="block font-medium">Import phone specifications</label>
          <a href="https://github.com/GetTechAPI/TechAPI/tree/develop/data/smartphone" target="_blank" rel="noreferrer" className="text-sm text-accent underline">Browse TechAPI phone records</a>
          <input id="phone-record" value={record} onChange={(e) => setRecord(e.target.value)}
            placeholder="smartphone/samsung/2025/galaxy-s25.json"
            className="block min-h-11 w-full rounded-xl border border-border bg-transparent px-3" />
          <Button type="button" variant="secondary" disabled={!record.trim() || importing} onClick={loadPhone}>
            {importing ? "Importing…" : "Load specs"}
          </Button>
          {imported && <p role="status" className="text-sm">Specs loaded. Review the model, then enter your product photo, SKU, variant, price and stock before saving.</p>}
          {imported && (
            <details>
              <summary className="cursor-pointer text-sm text-accent">Review imported specs</summary>
              <dl className="mt-2 space-y-1 text-sm">
                {Object.entries(specs).map(([label, value]) => (
                  <div key={label}><dt className="inline font-medium">{label}: </dt><dd className="inline"><SpecValue label={label} value={value} /></dd></div>
                ))}
              </dl>
            </details>
          )}
        </section>
      )}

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
                { sku: "", colorName: "", colorHex: "#18181B", storage: null, ram: null, priceCents: 0, stock: 0 }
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
              min={100}
              required
              aria-label="Price in cents"
              title="Price in cents"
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
              min={0}
              required
              aria-label="Stock quantity"
              title="Stock quantity"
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

      <Button type="submit" disabled={importing} loading={loading}>
        Save Hardware
      </Button>
    </form>
  );
}
