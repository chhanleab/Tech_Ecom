import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { BRAND } from "@/config/brand";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: BRAND.currency,
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2
  }).format(cents / 100);
}

export function formatBadgeLabel(badge: string): string | null {
  switch (badge) {
    case "NEW":
      return "New";
    case "BESTSELLER":
      return "Bestseller";
    case "CUSTOMER_FAVORITE":
      return "Customer favorite";
    default:
      return null;
  }
}

export function formatVariantLabel(v: {
  colorName: string;
  storage?: string | null;
  ram?: string | null;
}): string {
  return [v.colorName, v.storage, v.ram].filter(Boolean).join(" · ");
}

export function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `VLT-${year}-${rand}`;
}
