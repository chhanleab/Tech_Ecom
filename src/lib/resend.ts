import { Resend } from "resend";
import { BRAND } from "@/config/brand";
import { formatPrice } from "./utils";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

export async function sendOrderConfirmationEmail(params: {
  to: string;
  customerName: string;
  orderNumber: string;
  items: { productName: string; variantLabel: string; quantity: number; priceCents: number }[];
  subtotalCents: number;
  shippingCents: number;
  discountCents: number;
  totalCents: number;
}) {
  if (!resend) {
    console.log("[Resend skipped - no RESEND_API_KEY]", params.orderNumber);
    return;
  }

  const rowsHtml = params.items
    .map(
      (item) => `
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid #e5e2dc;">
          <strong>${item.productName}</strong><br/>
          <span style="color:#666;font-size:13px;">${item.variantLabel} × ${item.quantity}</span>
        </td>
        <td style="padding:12px 0;border-bottom:1px solid #e5e2dc;text-align:right;">
          ${formatPrice(item.priceCents * item.quantity)}
        </td>
      </tr>`
    )
    .join("");

  await resend.emails.send({
    from: process.env.EMAIL_FROM || `${BRAND.name} <orders@${BRAND.domain}>`,
    to: params.to,
    subject: `Order Confirmed — ${params.orderNumber}`,
    html: `
      <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#F4F1EC;padding:40px 20px;color:#141413;">
        <div style="max-width:560px;margin:0 auto;background:#FAF8F5;border-radius:24px;padding:36px;border:1px solid #DED9D0;">
          <div style="font-size:13px;letter-spacing:0.18em;text-transform:uppercase;color:#1D4ED8;font-weight:600;">${BRAND.name}</div>
          <h1 style="font-family:Georgia,serif;font-weight:400;font-size:28px;margin:12px 0;">Thank you, ${params.customerName}.</h1>
          <p style="color:#595753;font-size:15px;line-height:1.6;">Your order <strong>${params.orderNumber}</strong> has been confirmed and is entering preparation.</p>
          <table style="width:100%;border-collapse:collapse;margin:24px 0;font-size:14px;">
            ${rowsHtml}
          </table>
          <div style="font-size:14px;line-height:1.8;text-align:right;">
            <div>Subtotal: ${formatPrice(params.subtotalCents)}</div>
            ${params.discountCents > 0 ? `<div style="color:#1D4ED8;">Discount: -${formatPrice(params.discountCents)}</div>` : ""}
            <div>Shipping: ${params.shippingCents === 0 ? "Free" : formatPrice(params.shippingCents)}</div>
            <div style="font-size:18px;font-weight:600;margin-top:8px;">Total: ${formatPrice(params.totalCents)}</div>
          </div>
        </div>
      </div>
    `
  });
}
