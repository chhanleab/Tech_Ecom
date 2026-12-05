import { publicCatalog } from "@/lib/public-catalog";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const page = Number(params.get("page") ?? 1);
  if (!Number.isSafeInteger(page) || page < 1 || page > 10000) {
    return NextResponse.json({ error: "Invalid page" }, { status: 400 });
  }
  const category = params.get("category");
  const products = await prisma.product.findMany({
    where: { ...publicCatalog, ...(category ? { category: { slug: category } } : {}) },
    include: { category: { select: { name: true, slug: true } }, variants: { orderBy: { priceCents: "asc" } } },
    orderBy: { slug: "asc" },
    take: 24,
    skip: (page - 1) * 24
  });
  return NextResponse.json({ page, products });
}
