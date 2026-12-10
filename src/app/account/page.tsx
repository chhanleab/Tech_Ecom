"use client";

import { useEffect, useState } from "react";
import { getProviders, useSession, signIn, signOut } from "next-auth/react";
import Link from "next/link";
import { Package, Heart, LogOut, Shield } from "lucide-react";
import { Button } from "@/components/ui/Button";

import { SignInForm } from "@/components/account/SignInForm";

export default function AccountPage() {
  const { data: session, status } = useSession();
  const [google, setGoogle] = useState(false);
  useEffect(() => {
    if (session) getProviders().then(p => setGoogle(Boolean(p?.google))).catch(() => {});
  }, [session]);

  if (status === "loading") {
    return <div className="mx-auto max-w-xl px-6 pt-36 text-center text-muted">Loading profile...</div>;
  }

  if (!session) return <SignInForm />;

  const isAdmin = (session.user as { role?: string })?.role === "ADMIN";

  return (
    <div className="mx-auto max-w-4xl px-6 pt-32 pb-24">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-8">
        <div>
          <span className="text-xs uppercase tracking-[0.2em] text-accent">Member Portal</span>
          <h1 className="mt-2 font-display text-4xl text-ink">{session.user?.name || session.user?.email}</h1>
          <p className="text-sm text-muted">{session.user?.email}</p>
        </div>
        {google && <Button variant="outline" onClick={() => signIn("google", { callbackUrl: "/account" })}>Connect Google account</Button>}
        <Button variant="outline" size="sm" onClick={() => signOut({ callbackUrl: "/" })}>
          <LogOut className="h-4 w-4" /> Sign Out
        </Button>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
        <Link href="/account/orders" className="rounded-card border border-border glass-surface p-6 hover:border-accent transition-colors">
          <Package className="h-6 w-6 text-accent" />
          <h2 className="mt-4 font-display text-2xl text-ink">Order History</h2>
          <p className="mt-1 text-sm text-muted">Track shipments and view receipts.</p>
        </Link>

        <Link href="/account/wishlist" className="rounded-card border border-border glass-surface p-6 hover:border-accent transition-colors">
          <Heart className="h-6 w-6 text-accent" />
          <h2 className="mt-4 font-display text-2xl text-ink">Saved Hardware</h2>
          <p className="mt-1 text-sm text-muted">Your bookmarked configurations.</p>
        </Link>

        {isAdmin && (
          <Link href="/admin" className="rounded-card border border-accent/40 bg-accent/5 p-6 hover:border-accent transition-colors">
            <Shield className="h-6 w-6 text-accent" />
            <h2 className="mt-4 font-display text-2xl text-ink">Admin Console</h2>
            <p className="mt-1 text-sm text-muted">Manage inventory, orders, and analytics.</p>
          </Link>
        )}
      </div>
    </div>
  );
}
