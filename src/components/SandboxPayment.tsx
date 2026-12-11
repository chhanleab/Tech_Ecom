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

  return <dialog ref={dialog} onCancel={close} aria-labelledby="pay-title" className="m-auto w-[min(92vw,25rem)] max-h-[94dvh] overflow-y-auto rounded-panel border border-border bg-surface p-6 text-center text-ink shadow-glass backdrop:bg-black/65 backdrop:backdrop-blur-sm">
    <div className="flex items-center justify-between text-xs text-muted"><span>ThyNet · ABA PayWay Sandbox</span><button type="button" onClick={close} aria-label="Close payment" className="rounded-full p-2"><X size={18}/></button></div>
    {paid && <CheckCircle2 className="mx-auto my-4 h-12 w-12 text-accent" />}
    <h2 id="pay-title" aria-live="polite" className="mt-3 font-display text-3xl">{paid ? "Payment complete" : state === "closed" ? "Payment closed" : "Scan to pay"}</h2>
    <p className="my-3 text-xl font-semibold">{formatPrice(payment.cents)} USD</p>
    {paid || state === "closed" ? <p className="text-sm text-muted">{paid ? "ABA confirmed your simulator payment." : "This payment is no longer pending."}</p> :
      <>{seconds > 0 && <img src={payment.qr} alt="Scan this PayWay QR with the ABA simulator" className="mx-auto my-4 w-56 max-w-full rounded-card bg-white p-3"/>}
      <p className="text-sm">{seconds ? "Scan with the ABA simulator and approve the payment." : "The scan window has ended. Check the status if you already paid."}</p>
      {seconds > 0 && <p className="mt-1 text-xs tabular-nums text-muted">QR expires in {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</p>}
      {seconds > 0 && payment.appLink && <a href={payment.appLink} className="mt-3 inline-block underline">Open ABA for this test payment</a>}
      <p role="status" className="mt-3 text-sm text-muted">{state === "offline" ? "Couldn’t reach the payment service. Retrying…" : "Waiting for payment confirmation…"}</p>
      <button type="button" className="mt-3 underline disabled:opacity-50" disabled={busy} onClick={() => retry(n => n + 1)}>Check payment status</button></>}
    <p className="my-4 text-xs text-muted">{payment.order}</p>
    <Link className="inline-block rounded-full bg-accent px-5 py-2 text-sm font-semibold text-bg" href={"/account/orders#" + payment.order}>View order history</Link>
    {paid && <Link className="ml-3 text-sm underline" href="/shop">Continue shopping</Link>}
  </dialog>;
}
