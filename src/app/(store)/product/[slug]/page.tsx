import { publicCatalog } from "@/lib/public-catalog";
import { SpecValue } from "@/components/product/SpecValue";
import { cache } from "react";
import { productImages } from "@/lib/product-images";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";
import { ProductCard } from "@/components/shop/ProductCard";
import { ProductDTO } from "@/types";
import { BRAND } from "@/config/brand";
import { Star } from "lucide-react";

export const revalidate = 60;

export async function generateStaticParams() {
  return prisma.product.findMany({ where: publicCatalog, select: { slug: true } });
}

const getProduct = cache(async (slug: string) => {
  return prisma.product.findUnique({
    where: { slug, AND: [publicCatalog] },
    include: {
      category: true,
      variants: { orderBy: { priceCents: "asc" } },
      reviews: {
        include: { user: { select: { name: true } } },
        orderBy: { createdAt: "desc" }
      }
    }
  });
});

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct(params.slug);
  if (!product) return { title: "Device Not Found" };

  return {
    title: product.name,
    description: product.tagline,
    openGraph: {
      title: `${product.name} | ${BRAND.name}`,
      description: product.tagline,
      images: productImages(product.images).slice(0, 1)
    }
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const productRaw = await getProduct(params.slug);

  if (!productRaw) notFound();

  const relatedRaw = await prisma.product.findMany({
    where: { ...publicCatalog, categoryId: productRaw.categoryId, id: { not: productRaw.id } },
    include: { category: true, variants: true },
    take: 4
  });

  const product: ProductDTO = {
    ...productRaw,
    images: productImages(productRaw.images),    specs: (productRaw.specs as Record<string, string>) || {}
  };

  const related: ProductDTO[] = relatedRaw.map((p) => ({
    ...p,
    images: productImages(p.images),    specs: (p.specs as Record<string, string>) || {}
  }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.images,
    description: product.description,
    brand: { "@type": "Brand", name: product.brand },
    aggregateRating: product.reviewCount ? {
      "@type": "AggregateRating",
      ratingValue: product.ratingAvg,
      reviewCount: product.reviewCount
    } : undefined,
    offers: product.variants.length ? {
      "@type": "AggregateOffer",
      priceCurrency: BRAND.currency,
      lowPrice: ((product.variants[0]?.priceCents || 0) / 100).toFixed(2),
      availability: product.variants.some((v) => v.stock > 0)
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock"
    } : undefined
  };

  return (
    <div className="mx-auto max-w-7xl px-6 pt-32 pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <ProductDetailClient product={product} />

      {/* Technical Specifications */}
      <section className="mt-20 border-t border-border pt-16">
        <h2 className="font-display text-3xl text-ink">
          Technical <em>Specifications</em>
        </h2>
        <div className="mt-8 overflow-hidden rounded-card border border-border glass-surface">
          <dl className="divide-y divide-border">
            {Object.entries(product.specs).map(([key, value]) => (
              <div key={key} className="grid grid-cols-1 gap-2 px-6 py-4 sm:grid-cols-3">
                <dt className="text-xs font-semibold uppercase tracking-wider text-muted">{key}</dt>
                <dd className="text-sm font-medium text-ink sm:col-span-2"><SpecValue label={key} value={value} /></dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="mt-20 border-t border-border pt-16">
        <h2 className="font-display text-3xl text-ink">
          Owner <em>Reviews</em> ({productRaw.reviews.length})
        </h2>
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {productRaw.reviews.map((rev) => (
            <div key={rev.id} className="rounded-card border border-border glass-surface p-6">
              <div className="flex items-center justify-between">
                <div className="flex gap-1 text-accent">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-accent" />
                  ))}
                </div>
                <span className="text-xs text-muted">Verified Purchase</span>
              </div>
              <h3 className="mt-3 font-medium text-ink">{rev.title}</h3>
              <p className="mt-2 text-sm text-muted leading-relaxed">{rev.body}</p>
              <div className="mt-4 text-xs font-medium text-ink">{rev.user.name || "ThyNet Member"}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Related Devices */}
      {related.length > 0 && (
        <section className="mt-20 border-t border-border pt-16">
          <h2 className="font-display text-3xl text-ink">
            Companion <em>Hardware</em>
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
