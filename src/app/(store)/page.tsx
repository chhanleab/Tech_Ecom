import { publicCatalog } from "@/lib/public-catalog";
import { productImages } from "@/lib/product-images";
import { prisma } from "@/lib/prisma";
import { ParallaxHero } from "@/components/home/ParallaxHero";
import { BestsellersCarousel } from "@/components/home/BestsellersCarousel";
import { ScrollStory } from "@/components/home/ScrollStory";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { CompareTeaser } from "@/components/home/CompareTeaser";
import { Newsletter } from "@/components/home/Newsletter";
import { ProductDTO } from "@/types";
import { Star } from "lucide-react";

export const revalidate = 60;

export default async function HomePage() {
  const [bestsellersRaw, categories, reviews] = await Promise.all([
    prisma.product.findMany({
      where: { ...publicCatalog, badge: { in: ["BESTSELLER", "NEW", "CUSTOMER_FAVORITE"] } },
      include: { category: true, variants: true },
      take: 8,
      orderBy: { featured: "desc" }
    }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.review.findMany({
      where: { product: publicCatalog },
      include: { user: { select: { name: true } }, product: { select: { name: true } } },
      take: 3,
      orderBy: { createdAt: "desc" }
    })
  ]);

  const bestsellers: ProductDTO[] = bestsellersRaw.map((p) => ({
    ...p,
    images: productImages(p.images),    specs: (p.specs as Record<string, string>) || {}
  }));

  return (
    <div>
      <ParallaxHero />
      {bestsellers.length > 0 && <BestsellersCarousel products={bestsellers} />}
      <ScrollStory />
      <CategoryGrid categories={categories} />
      <CompareTeaser products={bestsellers} />

      {/* Editorial Reviews */}
      {reviews.length > 0 && <section className="mx-auto max-w-7xl px-6 py-20">
        <span className="chip">Verified Owners</span>
        <h2 className="mt-2 font-display text-3xl sm:text-5xl text-ink">
          Notes from the <em>Field</em>
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {reviews.map((rev) => (
            <div key={rev.id} className="rounded-card border border-border glass-surface p-7 shadow-soft">
              <div className="flex gap-1 text-accent">
                {Array.from({ length: rev.rating }).map((_, idx) => (
                  <Star key={idx} className="h-4 w-4 fill-accent" />
                ))}
              </div>
              <h3 className="mt-4 font-display text-xl text-ink">&ldquo;{rev.title}&rdquo;</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{rev.body}</p>
              <div className="mt-6 border-t border-border pt-4 text-xs text-muted">
                <strong className="text-ink">{rev.user.name || "Verified Buyer"}</strong> · {rev.product.name}
              </div>
            </div>
          ))}
        </div>
      </section>}

      <Newsletter />
    </div>
  );
}
