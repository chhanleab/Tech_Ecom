import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";

export async function POST(req: NextRequest) {
  try {
    const { code, subtotalCents } = await req.json();
    const normalized = String(code || "").trim().toUpperCase();

    const promo = await prisma.promoCode.findUnique({ where: { code: normalized } });
    if (!promo || !promo.active || (promo.expiresAt && promo.expiresAt < new Date())) {
      return NextResponse.json({ error: "Invalid or expired promo code." }, { status: 400 });
    }

    if (subtotalCents < promo.minOrderCents) {
      return NextResponse.json(
        { error: `Requires a minimum order of ${formatPrice(promo.minOrderCents)}.` },
        { status: 400 }
      );
    }

    return NextResponse.json({
      promo: {
        code: promo.code,
        discountPercent: promo.discountPercent,
        discountCents: promo.discountCents,
        minOrderCents: promo.minOrderCents
      }
    });
  } catch {
    return NextResponse.json({ error: "Unable to validate promo code." }, { status: 500 });
  }
}
