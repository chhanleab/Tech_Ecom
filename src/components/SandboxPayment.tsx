"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, X } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useCartStore } from "@/store/useCartStore";

export type Payment = { order: string; qr: string; cents: number; expiresAt: number; appLink?: string; cart: string };
export function SandboxPayment({ payment, close }: { payment: Payment; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState("pending");
  const [attempt, retry] = useState(0);
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(Date.now);
  const seconds = Math.max(0, Math.ceil((payment.expiresAt - now) / 1000));
  useEffect(() => {
    if (state === "paid" || state === "closed" || !seconds) return;
    const tick = setTimeout(() => setNow(Date.now()), 1000);
    return () => clearTimeout(tick);
  }, [state, seconds]);
  const paid = state === "paid";
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    async function check() {
      setBusy(true);
      try {
        const response = await fetch("/api/payway/sandbox/status?order=" + encodeURIComponent(payment.order), { cache: "no-store", signal: controller.signal });
        if (!response.ok) throw new Error();
        const { status } = await response.json();
        if (controller.signal.aborted) return;
        if (["PAID", "PROCESSING", "SHIPPED", "DELIVERED"].includes(status)) {
          setState("paid");
          const cart = useCartStore.getState();
          if (JSON.stringify(cart.items.map(({ variantId, quantity }) => ({ variantId, quantity }))) === payment.cart) cart.clearCart();
          return;
        }
        if (status !== "PENDING") { setState("closed"); return; }
        setState("pending");
      } catch {
        if (controller.signal.aborted) return;
        setState("offline");
      } finally {
        if (!controller.signal.aborted) setBusy(false);
      }
      if (Date.now() < payment.expiresAt + 60000) timer = setTimeout(check, 5000);
    }
    void check();
    return () => { controller.abort(); clearTimeout(timer); };
  }, [payment, attempt]);

  const waiting = !paid && state !== "closed";
  return <dialog ref={dialog} onCancel={close} aria-labelledby="pay-title"
    className="m-auto max-h-[90dvh] w-[min(94vw,42rem)] overflow-y-auto rounded-panel border border-border bg-bg p-0 text-ink shadow-glass backdrop:bg-slate-950/40 backdrop:backdrop-blur-sm">
    <div className="bg-gradient-to-br from-cyan/20 via-surface/80 to-accent/15 p-5 sm:p-8">
      <header className="flex items-start justify-between gap-4">
        <div><p className="text-sm font-semibold text-accent">ThyNet · ABA PayWay</p>
          <h2 id="pay-title" aria-live="polite" className="mt-1 font-display text-3xl">{paid ? "Payment complete" : waiting ? "Pay with KHQR" : "Payment closed"}</h2></div>
        <button type="button" onClick={close} aria-label="Close payment" className="rounded-full border border-border bg-surface/70 p-2"><X size={18}/></button>
      </header>
      <div className="my-5 grid items-center gap-5 rounded-card border border-border bg-surface/60 p-4 sm:grid-cols-2">
        {waiting && seconds > 0 ? <img src={payment.qr} alt="ABA simulator payment QR" className="mx-auto w-48 max-w-full rounded-xl bg-white p-2 sm:w-full"/> :
          paid ? <CheckCircle2 className="mx-auto h-16 w-16 text-accent"/> : null}
        <div><p className="text-xs text-muted">Sandbox payment · USD</p>
          <p className="mt-1 font-display text-4xl">{formatPrice(payment.cents)}</p>
          <p className="mt-3 text-sm">{paid ? "ABA confirmed your simulator payment." : !waiting ? "This payment has closed." : seconds ? "Scan the QR with your ABA simulator, then approve the payment." : "The QR has expired. Check the status if you already paid."}</p>
          {waiting && seconds > 0 && <p className="mt-3 text-xs font-medium tabular-nums text-accent">QR expires in {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</p>}
          <p className="mt-3 break-all text-xs text-muted">{payment.order}</p>
        </div>
      </div>
      {waiting && <p role="status" className="mb-4 text-sm text-muted">{state === "offline" ? "Payment status unavailable. Try again." : "Awaiting confirmation from ABA"}</p>}
      <div className="flex flex-wrap items-center gap-3 text-sm font-semibold">
        {waiting && seconds > 0 && payment.appLink && <a href={payment.appLink} className="rounded-full bg-accent px-5 py-3 text-white dark:text-bg">Open ABA</a>}
        {waiting && <button type="button" disabled={busy} onClick={() => retry(n => n + 1)} className="rounded-full border border-border bg-surface/60 px-4 py-3 disabled:opacity-60">Check status</button>}
        <Link href={"/account/orders#" + payment.order} className="rounded-full px-2 py-3 text-accent">Order history</Link>
        {paid && <Link href="/shop" className="text-accent">Continue shopping</Link>}
      </div>
    </div>
  </dialog>;
}
