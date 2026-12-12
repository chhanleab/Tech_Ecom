import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { OrderStatusSelect } from "@/components/admin/OrderStatusSelect";

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    include: { items: true },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div>
      <h2 className="font-display text-2xl text-ink">Customer Orders ({orders.length})</h2>
      <div className="mt-6 overflow-x-auto rounded-card border border-border glass-surface">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border text-xs uppercase text-muted">
            <tr>
              <th className="p-4">Order</th>
              <th className="p-4">Customer</th>
              <th className="p-4">Items</th>
              <th className="p-4">Total</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {orders.map((order) => (
              <tr key={order.id} data-order-id={order.id}>
                <td className="p-4 font-semibold text-ink">{order.orderNumber}</td>
                <td className="p-4">
                  <div className="text-ink">{order.customerName}</div>
                  <div className="text-xs text-muted">{order.customerEmail}</div>
                  {order.shippingAddress && typeof order.shippingAddress === "object" && !Array.isArray(order.shippingAddress) && <div className="mt-1 max-w-xs text-xs text-muted">{["phone", "line1", "city", "state", "postalCode", "country"].map(k => (order.shippingAddress as Record<string, unknown>)[k]).filter(v => typeof v === "string" && v).join(" · ")}</div>}
                </td>
                <td className="p-4 text-xs text-muted">
                  {order.items.map((i) => `${i.productName} ×${i.quantity}`).join(", ")}
                </td>
                <td className="p-4 font-semibold text-ink">{formatPrice(order.totalCents)}</td>
                <td className="p-4">
                  {(order.shippingMethod.startsWith("cash-") || order.shippingMethod === "test-cash") && <span className="mr-2">{order.shippingMethod === "test-cash" ? "Test cash on delivery" : "Cash on delivery"}</span>}
                  {order.shippingMethod === "test" && <span className="mr-2">Test · No charge</span>}
                  {order.shippingMethod === "payway-sandbox" ? "PayWay sandbox · " + order.status :
                    <OrderStatusSelect orderId={order.id} currentStatus={order.status} test={["test", "test-cash"].includes(order.shippingMethod)} />}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
