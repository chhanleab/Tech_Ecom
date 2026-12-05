import { publicCatalog } from "@/lib/public-catalog";
import { productImages } from "@/lib/product-images";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim() || "";
  if (!q) return NextResponse.json({ results: [] });

  const products = await prisma.product.findMany({
    where: {
      ...publicCatalog,
      OR: [
        { name: { contains: q } },
        { brand: { contains: q } },
        { shortSpecs: { contains: q } },
        { tagline: { contains: q } }
      ]
    },
    include: { category: true, variants: { orderBy: { priceCents: "asc" }, take: 1 } },
    take: 6
  });

  const results = products.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    brand: p.brand,
    shortSpecs: p.shortSpecs,
    image: productImages(p.images)[0],
    priceCents: p.variants[0]?.priceCents ?? null,
    category: p.category.name
  }));

  return NextResponse.json({ results });
}
