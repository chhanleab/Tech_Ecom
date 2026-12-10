import { publicCatalog } from "@/lib/public-catalog";
import { productImages } from "@/lib/product-images";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { AdminProductForm } from "@/components/admin/AdminProductForm";

export default async function AdminEditProductPage({ params }: { params: { id: string } }) {
  const categories = await prisma.category.findMany({ orderBy: { sortOrder: "asc" } });

  if (params.id === "new") {
    return <AdminProductForm categories={categories} />;
  }

  const product = await prisma.product.findUnique({
    where: { id: params.id, AND: [publicCatalog] },
    include: { variants: true }
  });

  if (!product) notFound();

  return (
    <AdminProductForm
      categories={categories}
      initialProduct={{
        ...product,
        images: productImages(product.images),        specs: (product.specs as Record<string, string>) || {}
      }}
    />
  );
}
