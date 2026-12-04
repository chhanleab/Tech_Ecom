import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import Link from "next/link";
import { LayoutDashboard, Package, ShoppingCart } from "lucide-react";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if ((session?.user as { role?: string } | undefined)?.role !== "ADMIN") redirect("/");

  return (
    <div className="mx-auto max-w-7xl px-6 pt-28 pb-24">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Operations</span>
          <h1 className="font-serif text-3xl text-ink">ThyNet Admin Console</h1>
        </div>
        <nav className="flex gap-2">
          <Link href="/admin" className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-xs font-medium hover:border-ink">
            <LayoutDashboard className="h-3.5 w-3.5" /> Overview
          </Link>
          <Link href="/admin/products" className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-xs font-medium hover:border-ink">
            <Package className="h-3.5 w-3.5" /> Products &amp; Stock
          </Link>
          <Link href="/admin/orders" className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-xs font-medium hover:border-ink">
            <ShoppingCart className="h-3.5 w-3.5" /> Orders
          </Link>
        </nav>
      </div>
      <div className="mt-8">{children}</div>
    </div>
  );
}
