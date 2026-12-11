import { createHmac, timingSafeEqual } from "node:crypto";

export const sandboxPurchaseUrl = "https://checkout-sandbox.payway.com.kh/api/payment-gateway/v1/payments/purchase";

export function sandboxCredentials() {
  const merchant = process.env.PAYWAY_SANDBOX_MERCHANT_ID;
  const key = process.env.PAYWAY_SANDBOX_API_KEY;
  if (merchant && key) return { merchant, key };
}

export function purchaseFields(merchant: string, key: string, order: string, cents: number, origin: string, now = new Date()) {
  // Signed fields are in PayWay Purchase API order. Omitted optional fields contribute empty strings.
  const fields = {
    req_time: now.toISOString().replace(/[^0-9]/g, "").slice(0, 14),
    merchant_id: merchant, tran_id: order, amount: (cents / 100).toFixed(2),
    return_url: Buffer.from(origin + "/api/payway/sandbox/callback").toString("base64"),
    cancel_url: origin + "/checkout", continue_success_url: origin + "/account/orders#" + order,
    currency: "USD", lifetime: "15"
  };
  return { ...fields, view_type: "hosted_view", hash: createHmac("sha512", key).update(Object.values(fields).join("")).digest("base64") };
}

export function validSignature(body: Record<string, unknown>, key: string, signature: string) {
  const values = Object.keys(body).sort().map(k => body[k]);
  if (values.some(v => v !== null && typeof v !== "string" && typeof v !== "number")) return false;
  const expected = createHmac("sha512", key).update(values.join("")).digest("base64");
  const received = Buffer.from(signature);
  return received.length === expected.length && timingSafeEqual(Buffer.from(expected), received);
}
