import { publicCatalog } from "@/lib/public-catalog";
import { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { BRAND } from "@/config/brand";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await prisma.product.findMany({ where: publicCatalog, select: { slug: true, updatedAt: true } });
  const productUrls = products.map((p) => ({
    url: `${BRAND.url}/product/${p.slug}`,
    lastModified: p.updatedAt
  }));

  return [
    { url: BRAND.url, lastModified: new Date() },
    { url: `${BRAND.url}/shop`, lastModified: new Date() },
    { url: `${BRAND.url}/about`, lastModified: new Date() },
    ...productUrls
  ];
}
