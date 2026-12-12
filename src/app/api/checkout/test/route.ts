import { notifyPurchase } from "@/lib/telegram";
import { randomUUID } from "node:crypto";
import { getServerSession } from "next-auth";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { productImages } from "@/lib/product-images";
import { publicCatalog } from "@/lib/public-catalog";
import { formatVariantLabel } from "@/lib/utils";
import { checkoutItemSchema, shippingAddressSchema } from "@/lib/validators";

import { purchaseFields, sandboxCredentials, sandboxPurchaseUrl } from "@/lib/payway-sandbox";

export const dynamic = "force-dynamic";
export function GET() {
  return Response.json({ paywaySandbox: Boolean(sandboxCredentials()), cardAvailable: Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET) }, { headers: { "Cache-Control": "no-store" } });
}

const requestSchema = z.object({
  items: z.array(checkoutItemSchema).min(1).max(50),
  requestId: z.string().uuid(),
  shippingAddress: shippingAddressSchema.optional(),
  provider: z.enum(["test", "test-cash", "payway-sandbox"]).default("test")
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
  const sandbox = input.data.provider === "payway-sandbox";
  const address = input.data.shippingAddress;
  if (input.data.provider === "test-cash" && !address?.phone) return Response.json({ error: "Enter delivery details and a phone number." }, { status: 400 });
  const noCharge = input.data.provider === "test";
  const credentials = sandboxCredentials();
  if (sandbox && !credentials) return Response.json({ error: "PayWay sandbox credentials are required." }, { status: 503 });
  async function respond(order: { orderNumber: string; totalCents: number; status: string }) {
    if (sandbox && credentials && order.status === "PENDING") {
      const origin = new URL(process.env.NEXTAUTH_URL || request.url).origin;
      const issuedAt = new Date();
      const fields = purchaseFields(credentials.merchant, credentials.key, order.orderNumber, order.totalCents, origin, issuedAt);
      const form = new FormData();
      for (const [name, value] of Object.entries(fields)) form.append(name, value);
      try {
        const response = await fetch(sandboxPurchaseUrl, { method: "POST", body: form,
          headers: { Accept: "application/json", Origin: origin, Referer: origin + "/checkout" },
          cache: "no-store", signal: AbortSignal.timeout(15000) });
        const result = await response.json();
        if (response.ok && result.status?.code === "00" && result.status.tran_id === order.orderNumber &&
            typeof result.qrImage === "string" && /^data:image\/png;base64,[a-z0-9+/=]+$/i.test(result.qrImage)) {
          const appLink = typeof result.abapay_deeplink === "string" && /^abamobilebank:\/\/ababank\.com\?/.test(result.abapay_deeplink)
            ? result.abapay_deeplink : undefined;
          return Response.json({ orderNumber: order.orderNumber, appLink, expiresAt: issuedAt.getTime() + Number(fields.lifetime) * 60000, totalCents: order.totalCents, sandboxQr: result.qrImage });
        }
      } catch {
        // The same request ID can retry a pending sandbox order.
      }
      return Response.json({ error: "ABA sandbox did not return a payment QR. Retry or check the sandbox merchant settings." }, { status: 502 });
    }
    return Response.json({ orderNumber: order.orderNumber });
  }
  const reference = `${input.data.provider}:${userId}:${requestId}`;
  const lookup = () => prisma.order.findUnique({ where: { stripeSessionId: reference }, select: { orderNumber: true, totalCents: true, status: true } });
  const previous = await lookup();
  if (previous) return respond(previous);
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
      orderNumber: sandbox ? "SBX-" + randomUUID().replace(/-/g, "").slice(0, 16) : "TEST-" + randomUUID().slice(0, 18), userId,
      customerEmail: session.user.email, customerName: address?.fullName || session.user.name || session.user.email,
      shippingMethod: input.data.provider, shippingAddress: address || {}, subtotalCents: subtotal,
      discountCents: noCharge ? subtotal : 0, shippingCents: 0, totalCents: noCharge ? 0 : subtotal,
      status: "PENDING", stripeSessionId: reference, items: { create: lines }
    }, select: { orderNumber: true, totalCents: true, status: true } });
    if (input.data.provider === "test-cash") await notifyPurchase(order.orderNumber, "Test cash order");
    return respond(order);
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      const existing = await lookup();
      if (existing) return respond(existing);
    }
    throw err;
  }
}
