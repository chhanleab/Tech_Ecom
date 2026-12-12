import { notifyPurchase } from "@/lib/telegram";
import { publicCatalog } from "@/lib/public-catalog";
import { productImages } from "@/lib/product-images";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { authOptions } from "@/lib/auth";
import { checkoutRequestSchema, calculateOrderTotals } from "@/lib/validators";
import { formatVariantLabel, generateOrderNumber } from "@/lib/utils";
import { BRAND } from "@/config/brand";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = checkoutRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid checkout input" }, { status: 400 });
    }

    if (parsed.data.paymentMethod === "card" && (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET)) {
      return NextResponse.json({ error: "Payments are temporarily unavailable." }, { status: 503 });
    }

    const { items, shippingAddress, shippingMethod, promoCode } = parsed.data;
    const session = await getServerSession(authOptions);

    const cash = parsed.data.paymentMethod === "cash";
    const userId = (session?.user as { id?: string } | undefined)?.id;
    if (cash && !userId) return NextResponse.json({ error: "Sign in to place a cash order." }, { status: 401 });
    if (cash && (!parsed.data.requestId || !shippingAddress.phone?.trim())) return NextResponse.json({ error: "A phone number and order reference are required." }, { status: 400 });
    const reference = `cash:${userId}:${parsed.data.requestId}`;
    const previousCash = () => prisma.order.findUnique({ where: { stripeSessionId: reference }, select: { orderNumber: true } });
    if (cash) {
      const previous = await previousCash();
      if (previous) return NextResponse.json(previous);
    }

    // Fetch authoritative variant prices and stock from the database
    const variantIds = items.map((i) => i.variantId);
    const dbVariants = await prisma.variant.findMany({
      where: { id: { in: variantIds }, product: publicCatalog },
      include: { product: true }
    });

    if (dbVariants.length !== variantIds.length) {
      return NextResponse.json({ error: "One or more selected items are no longer available." }, { status: 400 });
    }

    if (dbVariants.some(v => v.sku.startsWith("TEST-") && v.product.name.endsWith(" (Test)"))) {
      return NextResponse.json({ error: "Check out test products separately using test checkout." }, { status: 400 });
    }

    let subtotalCents = 0;
    const lineItemsData: {
      variantId: string;
      productName: string;
      variantLabel: string;
      image: string;
      priceCents: number;
      quantity: number;
    }[] = [];

    for (const item of items) {
      const variant = dbVariants.find((v) => v.id === item.variantId)!;
      if (variant.stock < item.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for ${variant.product.name} (${variant.colorName}).` },
          { status: 400 }
        );
      }
      subtotalCents += variant.priceCents * item.quantity;
      lineItemsData.push({
        variantId: variant.id,
        productName: variant.product.name,
        variantLabel: formatVariantLabel(variant),
        image: variant.image || productImages(variant.product.images)[0],
        priceCents: variant.priceCents,
        quantity: item.quantity
      });
    }

    const promo = promoCode
      ? await prisma.promoCode.findUnique({ where: { code: promoCode.toUpperCase() } })
      : null;

    const totals = calculateOrderTotals({
      subtotalCents,
      shippingMethod,
      promo: promo && promo.active ? promo : null
    });

    const orderNumber = generateOrderNumber();

    if (cash) {
      try {
        await prisma.$transaction(async tx => {
          await tx.order.create({ data: {
            orderNumber, userId, customerEmail: shippingAddress.email, customerName: shippingAddress.fullName,
            shippingAddress, shippingMethod: "cash-" + shippingMethod, subtotalCents,
            discountCents: totals.discountCents, shippingCents: totals.shippingCents, totalCents: totals.totalCents, promoCode: promo?.code || null,
            status: "PENDING", stripeSessionId: reference, items: { create: lineItemsData }
          } });
          for (const item of lineItemsData) {
            const reserved = await tx.variant.updateMany({ where: { id: item.variantId, stock: { gte: item.quantity } }, data: { stock: { decrement: item.quantity } } });
            if (!reserved.count) throw new Error("stock");
          }
        });
      } catch (error) {
        const previous = await previousCash();
        if (previous) return NextResponse.json(previous);
        if (error instanceof Error && error.message === "stock") return NextResponse.json({ error: "Stock changed. Please review your bag." }, { status: 409 });
        throw error;
      }
      await notifyPurchase(orderNumber, "Cash on delivery order");
      return NextResponse.json({ orderNumber });
    }

    const stripeSession = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: shippingAddress.email,
      line_items: [
        ...lineItemsData.map((item) => ({
          price_data: {
            currency: BRAND.currency.toLowerCase(),
            product_data: {
              name: `${item.productName} (${item.variantLabel})`,
              images: item.image ? [item.image] : []
            },
            unit_amount: item.priceCents
          },
          quantity: item.quantity
        })),
        ...(totals.shippingCents > 0
          ? [
              {
                price_data: {
                  currency: BRAND.currency.toLowerCase(),
                  product_data: {
                    name: shippingMethod === "express" ? "Priority Air Courier" : "Insured Ground Shipping"
                  },
                  unit_amount: totals.shippingCents
                },
                quantity: 1
              }
            ]
          : [])
      ],
      ...(totals.discountCents > 0
        ? {
            discounts: [
              {
                coupon: (
                  await stripe.coupons.create({
                    amount_off: totals.discountCents,
                    currency: BRAND.currency.toLowerCase(),
                    duration: "once",
                    name: promo?.code || "PROMO"
                  })
                ).id
              }
            ]
          }
        : {}),
      metadata: {
        orderNumber
      },
      success_url: `${BRAND.url}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${BRAND.url}/checkout`
    });

    const userRecord = session?.user?.email
      ? await prisma.user.findUnique({ where: { email: session.user.email } })
      : null;

    await prisma.order.create({
      data: {
        orderNumber,
        userId: userRecord?.id || null,
        customerEmail: shippingAddress.email,
        customerName: shippingAddress.fullName,
        shippingAddress,
        shippingMethod,
        subtotalCents: totals.subtotalCents,
        shippingCents: totals.shippingCents,
        discountCents: totals.discountCents,
        totalCents: totals.totalCents,
        promoCode: promo?.code || null,
        status: "PENDING",
        stripeSessionId: stripeSession.id,
        items: {
          create: lineItemsData
        }
      }
    });

    return NextResponse.json({ url: stripeSession.url });
  } catch (err) {
    console.error("Checkout error:", err);
    return NextResponse.json({ error: "Failed to create Stripe checkout session." }, { status: 500 });
  }
}
