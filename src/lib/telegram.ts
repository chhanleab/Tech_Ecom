import { prisma } from "@/lib/prisma";

export async function notifyPurchase(orderNumber: string, event: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return;
  try {
    const order = await prisma.order.findUniqueOrThrow({
      where: { orderNumber }, select: { totalCents: true, items: { select: { productName: true, quantity: true } } }
    });
    const total = (order.totalCents / 100).toFixed(2);
    const products = order.items.map(item => `${item.quantity} × ${item.productName}`).join("\n").slice(0, 2800);
    const text = `ThyNet · ${event}\n${orderNumber} · USD ${total}\n\n${products}`;
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(5000),
      body: JSON.stringify({ chat_id: chat, text, disable_notification: false })
    });
    if (!response.ok) console.warn("Telegram order alert rejected", orderNumber, response.status);
  } catch {
    console.warn("Telegram order alert unavailable", orderNumber);
  }
}
