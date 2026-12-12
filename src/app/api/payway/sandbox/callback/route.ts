import { notifyPurchase } from "@/lib/telegram";
import { prisma } from "@/lib/prisma";
import { sandboxCredentials, validSignature } from "@/lib/payway-sandbox";

export async function POST(request: Request) {
  const credentials = sandboxCredentials();
  if (!credentials) return new Response(null, { status: 503 });
  const data = await request.json().catch(() => null);
  if (!data || Array.isArray(data) || typeof data !== "object" ||
      !validSignature(data, credentials.key, request.headers.get("x-payway-hmac-sha512") || "")) {
    return new Response(null, { status: 401 });
  }
  if (String(data.status) !== "0") return new Response(null, { status: 204 });
  if (typeof data.tran_id !== "string" || !/^SBX-[a-f0-9]{16}$/.test(data.tran_id) ||
      data.original_currency !== "USD" || !/^\d+(\.\d{1,2})?$/.test(String(data.original_amount))) {
    return new Response(null, { status: 400 });
  }
  const order = await prisma.order.findUnique({ where: { orderNumber: data.tran_id } });
  if (!order || order.shippingMethod !== "payway-sandbox" || Math.round(Number(data.original_amount) * 100) !== order.totalCents) {
    return new Response(null, { status: 409 });
  }
  const updated = await prisma.order.updateMany({ where: { id: order.id, status: "PENDING" }, data: { status: "PAID" } });
  if (updated.count) await notifyPurchase(order.orderNumber, "PayWay sandbox paid");
  return new Response(null, { status: 204 });
}
