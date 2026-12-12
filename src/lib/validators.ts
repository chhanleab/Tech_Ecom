import { z } from "zod";
import { BRAND } from "@/config/brand";

export const shippingAddressSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  email: z.string().email("Valid email is required"),
  line1: z.string().min(3, "Street address is required"),
  line2: z.string().optional(),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State/Province is required"),
  postalCode: z.string().min(3, "Postal code is required"),
  country: z.string().min(2).default("US"),
  phone: z.string().optional()
});

export const checkoutItemSchema = z.object({
  variantId: z.string().min(1),
  quantity: z.number().int().min(1).max(10)
});

export const checkoutRequestSchema = z.object({
  items: z.array(checkoutItemSchema).min(1, "Cart cannot be empty"),
  shippingAddress: shippingAddressSchema,
  shippingMethod: z.enum(["standard", "express"]),
  paymentMethod: z.enum(["card", "cash"]).default("card"),
  requestId: z.string().uuid().optional(),
  promoCode: z.string().optional()
});

export const productUpsertSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  brand: z.string().min(1),
  tagline: z.string().min(4),
  description: z.string().min(10),
  shortSpecs: z.string().min(3),
  badge: z.enum(["NONE", "NEW", "BESTSELLER", "CUSTOMER_FAVORITE"]),
  featured: z.boolean().default(false),
  categoryId: z.string().min(1),
  images: z.array(z.string().min(1)).min(1),
  specs: z.record(z.string()),
  variants: z
    .array(
      z.object({
        id: z.string().optional(),
        sku: z.string().min(2),
        colorName: z.string().min(1),
        colorHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
        storage: z.string().nullable().optional(),
        ram: z.string().nullable().optional(),
        priceCents: z.number().int().min(100),
        stock: z.number().int().min(0)
      })
    )
    .min(1)
});

export function calculateOrderTotals(params: {
  subtotalCents: number;
  shippingMethod: "standard" | "express";
  promo?: { discountPercent: number | null; discountCents: number | null; minOrderCents: number } | null;
}) {
  let discountCents = 0;
  if (params.promo && params.subtotalCents >= params.promo.minOrderCents) {
    if (params.promo.discountPercent) {
      discountCents = Math.round((params.subtotalCents * params.promo.discountPercent) / 100);
    } else if (params.promo.discountCents) {
      discountCents = Math.min(params.promo.discountCents, params.subtotalCents);
    }
  }

  const discountedSubtotal = Math.max(0, params.subtotalCents - discountCents);
  const qualifiesFreeShipping = discountedSubtotal >= BRAND.freeShippingThresholdCents;

  const shippingCents =
    params.shippingMethod === "express"
      ? BRAND.expressShippingCents
      : qualifiesFreeShipping
      ? 0
      : BRAND.standardShippingCents;

  const totalCents = discountedSubtotal + shippingCents;

  return {
    subtotalCents: params.subtotalCents,
    discountCents,
    shippingCents,
    totalCents,
    qualifiesFreeShipping
  };
}
