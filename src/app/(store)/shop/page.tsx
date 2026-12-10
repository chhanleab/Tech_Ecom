import { publicCatalog } from "@/lib/public-catalog";
import { unstable_cache } from "next/cache";
import { productImages } from "@/lib/product-images";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ShopFilters } from "@/components/shop/ShopFilters";
import { ProductCard } from "@/components/shop/ProductCard";
import { ProductDTO } from "@/types";
import { Prisma } from "@prisma/client";

export const metadata = {
  title: "Shop All Hardware",
  description: "Explore hardware from the ThyNet store."
};

interface ShopPageProps {
  searchParams: {
    category?: string;
    brand?: string;
    badge?: string;
    maxPrice?: string;
    inStock?: string;
    sort?: string;
    page?: string;
  };
}

const PAGE_SIZE = 12;

const getShopPage = unstable_cache(
  (where: Prisma.ProductWhereInput, orderBy: Prisma.ProductOrderByWithRelationInput, page: number) =>
    Promise.all([
      prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.product.findMany({ where: publicCatalog, distinct: ["brand"], select: { brand: true } }),
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        include: { category: true, variants: true },
        orderBy,
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE
      })
    ]),
  ["shop-page-owner-inventory"],
  { revalidate: 60 }
);

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const page = Math.max(1, Number(searchParams.page) || 1);

  const where: Prisma.ProductWhereInput = { ...publicCatalog };
  if (searchParams.category) {
    where.category = { slug: searchParams.category };
  }
  if (searchParams.brand) {
    where.brand = searchParams.brand;
  }
  if (searchParams.badge && ["NEW", "BESTSELLER", "CUSTOMER_FAVORITE"].includes(searchParams.badge)) {
    where.badge = searchParams.badge as "NEW" | "BESTSELLER" | "CUSTOMER_FAVORITE";
  }
  if (searchParams.maxPrice) {
    where.variants = { some: { priceCents: { lte: Number(searchParams.maxPrice) * 100 } } };
  }
  if (searchParams.inStock === "true") {
    where.variants = { some: { stock: { gt: 0 } } };
  }

  let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: "desc" };
  if (searchParams.sort === "rating") orderBy = { ratingAvg: "desc" };
  if (searchParams.sort === "name") orderBy = { name: "asc" };

  const [categories, brandsRaw, totalCount, productsRaw] = await getShopPage(where, orderBy, page);

  let products: ProductDTO[] = productsRaw.map((p) => ({
    ...p,
    images: productImages(p.images),    specs: (p.specs as Record<string, string>) || {}
  }));

  if (searchParams.sort === "price-asc") {
    products = products.sort((a, b) => (a.variants[0]?.priceCents || 0) - (b.variants[0]?.priceCents || 0));
  } else if (searchParams.sort === "price-desc") {
    products = products.sort((a, b) => (b.variants[0]?.priceCents || 0) - (a.variants[0]?.priceCents || 0));
  }

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  const buildUrl = (updates: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    const merged = { ...searchParams, ...updates, page: updates.page || "1" };
    Object.entries(merged).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    return `/shop?${params.toString()}`;
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-24 sm:px-6 sm:pt-32 pb-20">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-8 md:flex-row md:items-end">
        <div>
          <span className="chip">Catalog</span>
          <h1 className="mt-2 font-display text-4xl sm:text-6xl text-ink">
            Precision <em>Hardware</em>
          </h1>
        </div>
        <p className="text-sm text-muted">{totalCount} devices available</p>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 lg:mt-10 lg:gap-10 lg:grid-cols-12">
        {/* Filter Sidebar */}
        <ShopFilters key={JSON.stringify(searchParams)}>
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-widest text-ink">Category</h2>
            <div className="mt-3 flex flex-wrap gap-2 lg:flex-col lg:gap-1.5">
              <Link
                href={buildUrl({ category: undefined })}
                className={`rounded-full px-3.5 py-1.5 text-sm transition-colors ${
                  !searchParams.category ? "btn-glow text-white font-medium" : "text-muted hover:text-ink"
                }`}
              >
                All Categories
              </Link>
              {categories.map((c) => (
                <Link
                  key={c.id}
                  href={buildUrl({ category: c.slug })}
                  className={`rounded-full px-3.5 py-1.5 text-sm transition-colors ${
                    searchParams.category === c.slug ? "btn-glow text-white font-medium" : "text-muted hover:text-ink"
                  }`}
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-widest text-ink">Brand</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {brandsRaw.map(({ brand }) => {
                const active = searchParams.brand === brand;
                return (
                  <Link
                    key={brand}
                    href={buildUrl({ brand: active ? undefined : brand })}
                    className={`rounded-full border px-3.5 py-1 text-xs font-medium transition-colors ${
                      active
                        ? "border-accent bg-accent text-white"
                        : "border-border glass-surface text-ink hover:border-accent"
                    }`}
                  >
                    {brand}
                  </Link>
                );
              })}
            </div>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-widest text-ink">Price Ceiling</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {["300", "1000", "2000", "3500"].map((price) => {
                const active = searchParams.maxPrice === price;
                return (
                  <Link
                    key={price}
                    href={buildUrl({ maxPrice: active ? undefined : price })}
                    className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                      active ? "border-ink btn-glow text-white" : "border-border glass-surface text-muted hover:text-ink"
                    }`}
                  >
                    Under ${price}
                  </Link>
                );
              })}
            </div>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-widest text-ink">Availability</h2>
            <div className="mt-3">
              <Link
                href={buildUrl({ inStock: searchParams.inStock === "true" ? undefined : "true" })}
                className={`inline-flex items-center rounded-full border px-3.5 py-1.5 text-xs font-medium ${
                  searchParams.inStock === "true"
                    ? "border-accent bg-accent/10 text-accent"
                    : "border-border glass-surface text-muted hover:text-ink"
                }`}
              >
                {searchParams.inStock === "true" ? "✓ In Stock Only" : "Show In Stock Only"}
              </Link>
            </div>
          </div>

          {(searchParams.category || searchParams.brand || searchParams.maxPrice || searchParams.badge || searchParams.inStock) && (
            <Link href="/shop" className="inline-block text-xs font-medium text-accent underline">
              Reset all filters
            </Link>
          )}
        </ShopFilters>

        {/* Product Grid */}
        <div className="min-w-0 lg:col-span-9">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {[
                { label: "Featured", value: undefined },
                { label: "Highest Rated", value: "rating" },
                { label: "Price: Low to High", value: "price-asc" },
                { label: "Price: High to Low", value: "price-desc" }
              ].map((s) => (
                <Link
                  key={s.label}
                  href={buildUrl({ sort: s.value })}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    searchParams.sort === s.value || (!searchParams.sort && !s.value)
                      ? "bg-surface-alt text-ink border border-ink/20"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  {s.label}
                </Link>
              ))}
            </div>
          </div>

          {totalCount === 0 && !Object.values(searchParams).some(Boolean) ? (
            <div className="rounded-panel border border-border glass-surface p-12 text-center">
              <h2 className="font-display text-2xl text-ink">New products coming soon</h2>
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-panel border border-border glass-surface p-16 text-center">
              <h3 className="font-display text-2xl text-ink">No matching hardware</h3>
              <p className="mt-2 text-sm text-muted">Try widening your price ceiling or clearing category filters.</p>
              <Link href="/shop" className="mt-6 inline-block rounded-full btn-glow px-6 py-2.5 text-sm text-white">
                View All Products
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-12 flex items-center justify-center gap-2">
              {Array.from({ length: totalPages }).map((_, idx) => {
                const pageNum = idx + 1;
                return (
                  <Link
                    key={pageNum}
                    href={buildUrl({ page: String(pageNum) })}
                    className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-medium ${
                      pageNum === page
                        ? "btn-glow text-white"
                        : "border border-border glass-surface text-ink hover:border-accent"
                    }`}
                  >
                    {pageNum}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
