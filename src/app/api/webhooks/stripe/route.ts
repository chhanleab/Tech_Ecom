import { notifyPurchase } from "@/lib/telegram";
import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import { sendOrderConfirmationEmail } from "@/lib/resend";

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("stripe-signature");

  if (!signature || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Missing webhook signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error("Stripe signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object as Stripe.Checkout.Session;

    if (session.payment_status !== "paid") return NextResponse.json({ received: true });
    const order = await prisma.order.findUnique({
      where: { stripeSessionId: session.id },
      include: { items: true }
    });

    if (order && order.status === "PENDING") {
      const confirmed = await prisma.$transaction(async (tx) => {
        const changed = await tx.order.updateMany({
          where: { id: order.id, status: "PENDING" },
          data: {
            status: "PAID",
            stripePaymentId: typeof session.payment_intent === "string" ? session.payment_intent : null
          }
        });

        if (!changed.count) return false;
        for (const item of order.items) {
          await tx.variant.update({
            where: { id: item.variantId },
            data: { stock: { decrement: item.quantity } }
          });
        }
        return true;
      });
      if (!confirmed) return NextResponse.json({ received: true });
      await notifyPurchase(order.orderNumber, session.livemode ? "Card payment received" : "Test card payment received");

      await sendOrderConfirmationEmail({
        to: order.customerEmail,
        customerName: order.customerName,
        orderNumber: order.orderNumber,
        items: order.items,
        subtotalCents: order.subtotalCents,
        shippingCents: order.shippingCents,
        discountCents: order.discountCents,
        totalCents: order.totalCents
      });
    }
  }

  return NextResponse.json({ received: true });
}
