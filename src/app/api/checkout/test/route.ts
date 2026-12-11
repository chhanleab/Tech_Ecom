import { randomUUID } from "node:crypto";
import { getServerSession } from "next-auth";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { productImages } from "@/lib/product-images";
import { publicCatalog } from "@/lib/public-catalog";
import { formatVariantLabel } from "@/lib/utils";
import { checkoutItemSchema } from "@/lib/validators";

const requestSchema = z.object({
  items: z.array(checkoutItemSchema).min(1).max(50),
  requestId: z.string().uuid()
});

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId || !session?.user?.email) {
    return Response.json({ error: "Sign in to place a test order." }, { status: 401 });
  }
  const input = requestSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return Response.json({ error: "Invalid test cart." }, { status: 400 });
  const { items, requestId } = input.data;
  const reference = `test:${userId}:${requestId}`;
  const lookup = () => prisma.order.findUnique({ where: { stripeSessionId: reference }, select: { orderNumber: true } });
  const previous = await lookup();
  if (previous) return Response.json(previous);
  const variants = await prisma.variant.findMany({
    where: { id: { in: items.map(i => i.variantId) }, sku: { startsWith: "TEST-" },
      product: { ...publicCatalog, name: { endsWith: " (Test)" }, AND: { slug: { startsWith: "test-" } } } },
    include: { product: true }
  });
  if (variants.length !== items.length) return Response.json({ error: "Choose only labeled test products." }, { status: 400 });
  const quantities = new Map(items.map(i => [i.variantId, i.quantity]));
  const lines = variants.map(v => ({
    variantId: v.id, productName: v.product.name, variantLabel: formatVariantLabel(v),
    image: v.image || productImages(v.product.images)[0], priceCents: v.priceCents, quantity: quantities.get(v.id)!
  }));
  if (variants.some(v => v.stock < quantities.get(v.id)!)) return Response.json({ error: "Quantity exceeds available stock." }, { status: 400 });
  const subtotal = lines.reduce((sum, item) => sum + item.priceCents * item.quantity, 0);
  try {
    const order = await prisma.order.create({ data: {
      orderNumber: "TEST-" + randomUUID().slice(0, 18), userId,
      customerEmail: session.user.email, customerName: session.user.name || session.user.email,
      shippingMethod: "test", shippingAddress: {}, subtotalCents: subtotal,
      discountCents: subtotal, shippingCents: 0, totalCents: 0,
      status: "PENDING", stripeSessionId: reference, items: { create: lines }
    }, select: { orderNumber: true } });
    return Response.json(order, { status: 201 });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      const existing = await lookup();
      if (existing) return Response.json(existing);
    }
    throw err;
  }
}
