import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";

export default async function AccountOrdersPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) redirect("/account");

  const userId = (session.user as { id?: string }).id;
  if (!userId) redirect("/account");

  const orders = await prisma.order.findMany({
    where: { userId },
    include: { items: true },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="mx-auto max-w-4xl px-6 pt-32 pb-24">
      <h1 className="font-display text-4xl text-ink">
        Order <em>History</em>
      </h1>

      {orders.length === 0 ? (
        <p className="mt-8 text-muted">You have not placed any orders yet.</p>
      ) : (
        <div className="mt-8 space-y-6">
          {orders.map((order) => (
            <div id={order.orderNumber} key={order.id} className="rounded-card border border-border glass-surface p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
                <div>
                  <div className="font-semibold text-ink">{order.orderNumber}</div>
                  <div className="text-xs text-muted">{new Date(order.createdAt).toLocaleDateString()}</div>
                </div>
                <div className="flex items-center gap-4">
                  <Badge variant="accent">{order.shippingMethod === "test-cash" ? "Test cash on delivery · " + order.status : order.shippingMethod.startsWith("cash-") ? "Cash on delivery · " + order.status : order.shippingMethod === "test" ? "Test · No charge · " + order.status : order.shippingMethod === "payway-sandbox" ? "PayWay sandbox · " + order.status : order.status}</Badge>
                  <span className="font-semibold text-ink">{formatPrice(order.totalCents)}</span>
                </div>
              </div>
              <ul className="mt-4 space-y-2 text-sm">
                {order.items.map((item) => (
                  <li key={item.id} className="flex justify-between text-muted">
                    <span>{item.productName} ({item.variantLabel}) × {item.quantity}</span>
                    <span className="text-ink">{formatPrice(item.priceCents * item.quantity)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
