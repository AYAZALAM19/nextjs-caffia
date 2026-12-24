import { SHIPPING_FEE } from "@/lib/shipping";

export type ShippingConfig = { fee: number; currency: string };

// Whatever the backend sends is checked; anything odd means the known flat fee
export function normalizeShippingConfig(body: unknown): ShippingConfig {
  const fee = Number((body as any)?.fee);
  const ok = (body as any)?.fee !== null && (body as any)?.fee !== "" && Number.isFinite(fee) && fee >= 0;
  return { fee: ok ? fee : SHIPPING_FEE, currency: "INR" };
}
