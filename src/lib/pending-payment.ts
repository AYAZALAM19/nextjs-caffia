// The order created at "Continue to Payment" that is not paid yet, kept for this browser tab so
// "Pay again" works after a cancel, a failed payment or a refresh. Only ids and the amount are kept.
import type { CheckoutOrder } from "@/lib/razorpay-checkout";

const KEY = "caffia_pending_payment";
const MAX_AGE_MS = 24 * 60 * 60 * 1000;

// `items` is only for showing what is being paid when the server already emptied the cart
export type PendingPayment = { order: CheckoutOrder; signature: string; savedAt: number; items?: any[] };
type Line = { variantId: number; quantity: number };

export const cartSignature = (lines: Line[]) =>
  [...lines].sort((a, b) => a.variantId - b.variantId).map((l) => `${l.variantId}:${l.quantity}`).join(",");

export function savePendingPayment(order: CheckoutOrder, lines: Line[], items?: any[]) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ order, signature: cartSignature(lines), savedAt: Date.now(), items }));
  } catch {
    // Storage blocked: Pay again just won't survive a refresh
  }
}

export function loadPendingPayment(): PendingPayment | null {
  try {
    const raw = JSON.parse(sessionStorage.getItem(KEY) || "null");
    if (!raw?.order?.razorpayOrderId || typeof raw.signature !== "string" || Date.now() - raw.savedAt > MAX_AGE_MS) return null;
    return raw;
  } catch {
    return null;
  }
}

export function clearPendingPayment() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // nothing to clear
  }
}

// The saved order belongs to this cart when the cart is empty (the backend already emptied it) or
// still holds the same items. A changed cart means a new order.
export const pendingMatchesCart = (pending: PendingPayment, lines: Line[]) =>
  lines.length === 0 || cartSignature(lines) === pending.signature;
