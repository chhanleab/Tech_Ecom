import { notifyPurchase } from "@/lib/telegram";
import { createHmac } from "node:crypto";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sandboxCredentials } from "@/lib/payway-sandbox";

export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) return new Response(null, { status: 401 });
  const orderNumber = new URL(request.url).searchParams.get("order") || "";
  if (!/^SBX-[a-f0-9]{16}$/.test(orderNumber)) return new Response(null, { status: 400 });
  const where = { userId, orderNumber, shippingMethod: "payway-sandbox" };
  const order = await prisma.order.findFirst({ where, select: { status: true, totalCents: true } });
  if (!order) return new Response(null, { status: 404 });
  const reply = (status: string) => Response.json({ status }, { headers: { "Cache-Control": "private, no-store" } });
  if (order.status !== "PENDING") return reply(order.status);
  const credentials = sandboxCredentials();
  if (!credentials) return new Response(null, { status: 503 });
  const req_time = new Date().toISOString().replace(/\D/g, "").slice(0, 14);
  const hash = createHmac("sha512", credentials.key).update(req_time + credentials.merchant + orderNumber).digest("base64");
  try {
    const response = await fetch("https://checkout-sandbox.payway.com.kh/api/payment-gateway/v1/payments/check-transaction-2", {
      method: "POST", headers: { "Content-Type": "application/json" }, cache: "no-store", signal: AbortSignal.timeout(8000),
      body: JSON.stringify({ req_time, merchant_id: credentials.merchant, tran_id: orderNumber, hash })
    });
    const result = await response.json();
    if (!response.ok || result.status?.tran_id !== orderNumber || result.status.code !== "00") return new Response(null, { status: 502 });
    const payment = result.data;
    if (payment?.payment_status === "APPROVED" && String(payment.payment_status_code) === "0") {
      if (payment.payment_currency !== "USD" || !/^\d+(\.\d{1,2})?$/.test(String(payment.original_amount)) ||
          Math.round(Number(payment.original_amount) * 100) !== order.totalCents) return new Response(null, { status: 409 });
      const updated = await prisma.order.updateMany({ where: { ...where, status: "PENDING" }, data: { status: "PAID" } });
      if (updated.count) await notifyPurchase(orderNumber, "PayWay sandbox paid");
      return reply((await prisma.order.findUniqueOrThrow({ where: { orderNumber }, select: { status: true } })).status);
    }
    if (["DECLINED", "CANCELLED", "EXPIRED"].includes(payment?.payment_status)) return reply(payment.payment_status);
    return reply("PENDING");
  } catch {
    return new Response(null, { status: 503 });
  }
}
