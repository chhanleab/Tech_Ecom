import { publicCatalog } from "@/lib/public-catalog";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    where: publicCatalog,
    include: { category: true, variants: true },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl text-ink">Catalog &amp; Inventory ({products.length})</h2>
        <Link href="/admin/products/new">
          <Button size="sm">+ New Product</Button>
        </Link>
      </div>

      <div className="mt-6 overflow-x-auto rounded-card border border-border glass-surface">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border text-xs uppercase text-muted">
            <tr>
              <th className="p-4">Device</th>
              <th className="p-4">Category</th>
              <th className="p-4">Base Price</th>
              <th className="p-4">Total Stock</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {products.map((p) => {
              const totalStock = p.variants.reduce((sum, v) => sum + v.stock, 0);
              return (
                <tr key={p.id}>
                  <td className="p-4 font-medium text-ink">{p.name}</td>
                  <td className="p-4 text-muted">{p.category.name}</td>
                  <td className="p-4 text-ink">{formatPrice(p.variants[0]?.priceCents || 0)}</td>
                  <td className="p-4 text-ink">{totalStock} units</td>
                  <td className="p-4 text-right">
                    <Link href={`/admin/products/${p.id}`} className="text-xs font-medium text-accent hover:underline">
                      Edit
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
