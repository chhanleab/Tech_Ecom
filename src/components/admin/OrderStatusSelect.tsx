"use client";

import { useState } from "react";

const STATUSES = ["PENDING", "PAID", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"];

export function OrderStatusSelect({ orderId, currentStatus }: { orderId: string; currentStatus: string }) {
  const [status, setStatus] = useState(currentStatus);

  const handleChange = async (next: string) => {
    setStatus(next);
    await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next })
    });
  };

  return (
    <select
      value={status}
      onChange={(e) => handleChange(e.target.value)}
      className="h-9 rounded-full border border-border bg-white/50 dark:bg-white/[0.06] backdrop-blur-md px-3 text-xs font-medium text-ink"
    >
      {STATUSES.map((s) => (
        <option key={s} value={s}>{s}</option>
      ))}
    </select>
  );
}
