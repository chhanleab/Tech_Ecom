import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import Link from "next/link";
import { LayoutDashboard, Package, ShoppingCart } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/owner");
  if ((session?.user as { role?: string } | undefined)?.role !== "ADMIN") redirect("/");

  return (
    <div className="mx-auto max-w-7xl px-6 pt-28 pb-24">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <span className="chip">Operations</span>
          <h1 className="font-display text-3xl text-ink">ThyNet Admin Console</h1>
        </div>
        <nav className="flex flex-wrap gap-2">
          <Link href="/admin" className="inline-flex items-center gap-2 rounded-full border border-border glass-surface px-4 py-2 text-xs font-medium hover:border-accent">
            <LayoutDashboard className="h-3.5 w-3.5" /> Overview
          </Link>
          <Link href="/admin/products" className="inline-flex items-center gap-2 rounded-full border border-border glass-surface px-4 py-2 text-xs font-medium hover:border-accent">
            <Package className="h-3.5 w-3.5" /> Products &amp; Stock
          </Link>
          <Link href="/admin/orders" className="inline-flex items-center gap-2 rounded-full border border-border glass-surface px-4 py-2 text-xs font-medium hover:border-accent">
            <ShoppingCart className="h-3.5 w-3.5" /> Orders
          </Link>
        </nav>
      </div>
      <div className="mt-8">{children}</div>
    </div>
  );
}
