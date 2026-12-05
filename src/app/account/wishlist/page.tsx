import { publicCatalog } from "@/lib/public-catalog";
import { productImages } from "@/lib/product-images";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/shop/ProductCard";
import { ProductDTO } from "@/types";

export default async function WishlistPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) redirect("/account");

  const items = await prisma.wishlistItem.findMany({
    where: { product: publicCatalog, user: { email: session.user.email } },
    include: { product: { include: { category: true, variants: true } } }
  });

  const products: ProductDTO[] = items.map((i) => ({
    ...i.product,
    images: productImages(i.product.images),    specs: (i.product.specs as Record<string, string>) || {}
  }));

  return (
    <div className="mx-auto max-w-6xl px-6 pt-32 pb-24">
      <h1 className="font-display text-4xl text-ink">
        Saved <em>Hardware</em>
      </h1>
      {products.length === 0 ? (
        <p className="mt-8 text-muted">Your wishlist is currently empty.</p>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
