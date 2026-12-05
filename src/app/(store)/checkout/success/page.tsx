import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { ClearCartOnMount } from "@/components/layout/ClearCartOnMount";

export const dynamic = "force-dynamic";

export default async function CheckoutSuccessPage({
  searchParams
}: {
  searchParams: { session_id?: string };
}) {
  const order = searchParams.session_id
    ? await prisma.order.findUnique({
        where: { stripeSessionId: searchParams.session_id },
        include: { items: true }
      })
    : null;

  return (
    <div className="mx-auto max-w-2xl px-6 pt-36 pb-24 text-center">
      <ClearCartOnMount />
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent/10 text-accent">
        <CheckCircle2 className="h-8 w-8" />
      </div>

      <h1 className="mt-6 font-display text-4xl sm:text-5xl text-ink">
        Order <em>Confirmed</em>
      </h1>
      <p className="mt-3 text-base text-muted">
        Thank you for choosing ThyNet. Your hardware allocation is confirmed and a receipt has been sent to your email.
      </p>

      {order && (
        <div className="mt-10 rounded-panel border border-border glass-surface p-8 text-left">
          <div className="flex justify-between border-b border-border pb-4 text-sm">
            <span className="text-muted">Order Reference</span>
            <span className="font-semibold text-ink">{order.orderNumber}</span>
          </div>
          <ul className="divide-y divide-border my-4">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between py-3 text-sm">
                <div>
                  <div className="font-medium text-ink">{item.productName}</div>
                  <div className="text-xs text-muted">{item.variantLabel} × {item.quantity}</div>
                </div>
                <div className="font-semibold text-ink">{formatPrice(item.priceCents * item.quantity)}</div>
              </li>
            ))}
          </ul>
          <div className="flex justify-between border-t border-border pt-4 text-base font-semibold text-ink">
            <span>Total Paid</span>
            <span>{formatPrice(order.totalCents)}</span>
          </div>
        </div>
      )}

      <div className="mt-8 flex justify-center gap-4">
        <Link href="/account/orders">
          <Button variant="outline">View Order History</Button>
        </Link>
        <Link href="/shop">
          <Button>Continue Exploring</Button>
        </Link>
      </div>
    </div>
  );
}
