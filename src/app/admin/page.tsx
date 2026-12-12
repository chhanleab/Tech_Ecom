import { publicCatalog } from "@/lib/public-catalog";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";

export default async function AdminOverviewPage() {
  const [orders, productCount, lowStockVariants] = await Promise.all([
    prisma.order.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.product.count({ where: publicCatalog }),
    prisma.variant.findMany({
      where: { product: publicCatalog, stock: { lte: 8 } },
      include: { product: { select: { name: true } } },
      take: 8
    })
  ]);

  const grossRevenue = orders
    .filter((o) => o.shippingMethod !== "test" && o.shippingMethod !== "test-cash" && (!o.shippingMethod.startsWith("cash-") || ["PAID", "DELIVERED"].includes(o.status)) && o.shippingMethod !== "payway-sandbox" && o.status !== "CANCELLED" && o.status !== "REFUNDED")
    .reduce((sum, o) => sum + o.totalCents, 0);

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <div className="rounded-card border border-border glass-surface p-6">
          <div className="text-xs uppercase tracking-wider text-muted">Gross Revenue</div>
          <div className="mt-2 font-display text-4xl text-ink">{formatPrice(grossRevenue)}</div>
        </div>
        <div className="rounded-card border border-border glass-surface p-6">
          <div className="text-xs uppercase tracking-wider text-muted">Total Orders</div>
          <div className="mt-2 font-display text-4xl text-ink">{orders.length}</div>
        </div>
        <div className="rounded-card border border-border glass-surface p-6">
          <div className="text-xs uppercase tracking-wider text-muted">Active SKUs</div>
          <div className="mt-2 font-display text-4xl text-ink">{productCount}</div>
        </div>
      </div>

      <div className="rounded-card border border-border glass-surface p-6">
        <h2 className="font-display text-2xl text-ink">Low Stock Alerts (&le; 8 units)</h2>
        <div className="mt-4 divide-y divide-border text-sm">
          {lowStockVariants.map((v) => (
            <div key={v.id} className="flex items-center justify-between py-3">
              <div>
                <span className="font-medium text-ink">{v.product.name}</span>{" "}
                <span className="text-muted">({v.colorName} · {v.sku})</span>
              </div>
              <span className="font-semibold text-amber-600">{v.stock} left</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
