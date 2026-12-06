// Flat charge on every order, from the client's shipping policy. The backend is what
// actually charges it (caffia-backend/src/utils/shipping.ts) — change both together.
export const SHIPPING_FEE = 100;

// Amounts of a placed order. `total` includes shipping; older orders have no fee.
export function orderAmounts(order: { total: string | number; shippingFee?: string | number | null }) {
  const shipping = Number(order.shippingFee ?? 0);
  return { subtotal: Number(order.total) - shipping, shipping };
}
