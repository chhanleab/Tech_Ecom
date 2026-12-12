import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { OrderStatus } from "@prisma/client";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if ((session?.user as { role?: string })?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const status = (await req.json().catch(() => null))?.status;
  if (!Object.values(OrderStatus).includes(status)) return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  const updated = await prisma.order.updateMany({
    where: { id: params.id, shippingMethod: { notIn: status === "PAID" || status === "REFUNDED" ? ["payway-sandbox", "test", "test-cash"] : ["payway-sandbox"] } },
    data: { status: status as OrderStatus }
  });

  return NextResponse.json({ updated: updated.count }, { status: updated.count ? 200 : 409 });
}
