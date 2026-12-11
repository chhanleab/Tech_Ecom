"use client";

import { useState } from "react";

const STATUSES = ["PENDING", "PAID", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"];

export function OrderStatusSelect({ orderId, currentStatus, test = false }: { orderId: string; currentStatus: string; test?: boolean }) {
  const [status, setStatus] = useState(currentStatus);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const handleChange = async (next: string) => {
    setSaving(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next })
      });
      if (!response.ok) throw new Error();
      setStatus(next);
    } catch {
      setError("Update failed. Try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <><select aria-label="Order status" disabled={saving}
      value={status}
      onChange={(e) => handleChange(e.target.value)}
      className="h-9 rounded-full border border-border bg-white/50 dark:bg-white/[0.06] backdrop-blur-md px-3 text-xs font-medium text-ink"
    >
      {(test ? STATUSES.filter(s => s !== "PAID" && s !== "REFUNDED") : STATUSES).map((s) => (
        <option key={s} value={s}>{s}</option>
      ))}
    </select>{error && <span role="alert">{error}</span>}</>
  );
}
