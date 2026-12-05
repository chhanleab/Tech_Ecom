import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { publicCatalog } from "@/lib/public-catalog";
import { productImages } from "@/lib/product-images";
import { ProductCard } from "@/components/shop/ProductCard";

export const revalidate = 60;

export default async function HomePage() {
  const phones = await prisma.product.findMany({
    where: { ...publicCatalog, category: { slug: "phones" } },
    include: { category: true, variants: { orderBy: { priceCents: "asc" } } },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    take: 24
  });
  const brands = Array.from(new Set(phones.map((phone) => phone.brand))).sort();
  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 pt-24 sm:px-6 sm:pt-32">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-6xl">Shop phones</h1>
        <Link href="/shop" className="rounded-full btn-glow px-5 py-3 text-sm font-medium text-white">Browse catalog</Link>
      </div>
      <nav aria-label="Phone brands" className="my-6 flex flex-wrap gap-2">
        {brands.map((brand) => <Link key={brand} href={`/shop?brand=${encodeURIComponent(brand)}`} className="glass-surface rounded-full border border-border px-4 py-2.5 text-sm">{brand}</Link>)}
      </nav>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {phones.map((phone) => <ProductCard key={phone.id} product={{ ...phone, images: productImages(phone.images), specs: phone.specs as Record<string, string> }} />)}
      </div>
    </section>
  );
}
