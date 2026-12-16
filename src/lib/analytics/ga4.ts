// GA4 ecommerce events. The GA tag itself is loaded once, by <GoogleAnalytics> in app/layout.tsx;
// this file only sends events to it. Only product fields go to GA4: never name, phone, email or
// address, so every payload is built field by field (never by spreading a cart or order object).

export type GaItem = {
  item_id: string;
  item_name: string;
  item_variant?: string;
  price: number;
  quantity: number;
};

type ItemSource = {
  variantId: number;
  sku?: string | null;
  name: string;
  weightGrams?: number;
  price: string | number;
  quantity: number;
};

export type GaEvent = "view_item" | "add_to_cart" | "view_cart" | "begin_checkout" | "add_payment_info" | "purchase";

const money = (n: number) => Math.round(n * 100) / 100;

export function toItem({ variantId, sku, name, weightGrams, price, quantity }: ItemSource): GaItem {
  return {
    item_id: sku || `variant-${variantId}`,
    item_name: name,
    ...(weightGrams ? { item_variant: `${weightGrams}g` } : {}),
    price: money(Number(price)),
    quantity,
  };
}

export function itemsFromCart(lines: any[]): GaItem[] {
  return lines.map((line) =>
    toItem({
      variantId: line.variantId,
      sku: line.variant?.sku,
      name: line.variant?.product?.name,
      weightGrams: line.variant?.weightGrams,
      price: line.unitPrice,
      quantity: line.quantity,
    })
  );
}

// The GA script loads after the page is interactive, so a page-open event can be ready first.
// Events pushed before the tag's own `config` call are lost, so wait for gtag instead.
function whenGtagReady(send: (gtag: (...args: unknown[]) => void) => void, triesLeft = 50) {
  const gtag = (window as any).gtag;
  if (typeof gtag === "function") send(gtag);
  else if (triesLeft > 0) setTimeout(() => whenGtagReady(send, triesLeft - 1), 200);
}

export function trackEcommerce(
  event: GaEvent,
  items: GaItem[],
  extra: { value?: number; transaction_id?: string; shipping?: number } = {},
  onSent?: () => void
) {
  if (typeof window === "undefined" || !process.env.NEXT_PUBLIC_GA_ID || items.length === 0) return;
  const value = money(items.reduce((sum, item) => sum + item.price * item.quantity, 0));
  const params = { currency: "INR", value, ...extra, items };
  whenGtagReady((gtag) => {
    gtag("event", event, params);
    onSent?.();
  });
}

// Orders paid in this browser whose purchase event has not been sent yet. An order leaves the list
// once sent, so a refresh (or opening an old order's thank-you page) sends nothing.
const PENDING_KEY = "caffia_ga_pending_purchases";
const sending = new Set<string>();

function readPending(): string[] {
  try {
    const list = JSON.parse(localStorage.getItem(PENDING_KEY) || "[]");
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function writePending(codes: string[]) {
  try {
    localStorage.setItem(PENDING_KEY, JSON.stringify(codes.slice(-20)));
  } catch {
    // Storage blocked: analytics must never break checkout
  }
}

// Call only after the backend has verified the payment
export function rememberPendingPurchase(orderCode: string) {
  writePending([...readPending().filter((code) => code !== orderCode), orderCode]);
}

// `order` is the backend's order record
export function trackPurchase(order: any) {
  const code: string = order?.publicOrderCode;
  if (order?.paymentStatus !== "COMPLETED" || !code || sending.has(code) || !readPending().includes(code)) return;
  sending.add(code);
  const items = (order.items ?? []).map((item: any) =>
    toItem({
      variantId: item.variantId,
      sku: item.sku,
      name: item.productName,
      weightGrams: item.variantWeightGrams,
      price: item.unitPrice,
      quantity: item.quantity,
    })
  );
  trackEcommerce(
    "purchase",
    items,
    { transaction_id: code, value: money(Number(order.total)), shipping: money(Number(order.shippingFee ?? 0)) },
    () => writePending(readPending().filter((c) => c !== code))
  );
}
