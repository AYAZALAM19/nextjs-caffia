// What the customer sees as the progress of an order, from the two statuses the backend keeps.
// There is no courier or tracking number in the backend, so none is shown.

export type StepState = "done" | "current" | "todo";
export type Tracking = {
  headline: string;
  note: string;
  tone: "success" | "progress" | "warning" | "danger";
  steps: { label: string; state: StepState }[];
};

const STEPS = ["Order placed", "Confirmed", "Packed", "Shipped", "Delivered"];
// How far each status has got, as an index into STEPS
const REACHED: Record<string, number> = { PENDING: 1, CONFIRMED: 1, PROCESSING: 2, SHIPPED: 3, DELIVERED: 4 };
const HEADLINES: Record<number, [string, string]> = {
  1: ["Order confirmed", "We have your order and your payment. It will be packed soon."],
  2: ["Being packed", "Your coffee is being packed fresh."],
  3: ["On the way", "Your order has left us and is on its way to you."],
  4: ["Delivered", "Your order was delivered. Enjoy your coffee!"],
};

export function trackOrder({ status, paymentStatus }: { status?: string | null; paymentStatus?: string | null }): Tracking {
  if (status === "CANCELLED") {
    return { headline: "Cancelled", note: "This order was cancelled.", tone: "danger", steps: [] };
  }
  const paid = paymentStatus === "COMPLETED" || paymentStatus === "paid";
  if (!paid && (status === "PENDING" || !status)) {
    return {
      headline: "Payment pending",
      note: "We have not received the payment for this order yet.",
      tone: "warning",
      steps: [],
    };
  }
  const reached = REACHED[status ?? ""] ?? 1;
  const [headline, note] = HEADLINES[reached];
  const steps = STEPS.map((label, i) => ({
    label,
    state: (reached === 4 || i < reached ? "done" : i === reached ? "current" : "todo") as StepState,
  }));
  return { headline, note, tone: reached === 4 ? "success" : "progress", steps };
}

// ---- Order list ----

type OrderLike = { status?: string | null; paymentStatus?: string | null };
const isPaid = (o: OrderLike) => o.paymentStatus === "COMPLETED" || o.paymentStatus === "paid";

export const itemsLabel = (n: number) => `${n} ${n === 1 ? "item" : "items"}`;

// Short label for the badge in the list
export function orderBadge(o: OrderLike): { label: string; tone: Tracking["tone"] | "muted" } {
  if (o.status === "CANCELLED") {
    // Closed before it was ever paid: an abandoned checkout, not a purchase that was cancelled
    return isPaid(o) ? { label: "Cancelled", tone: "danger" } : { label: "Not completed", tone: "muted" };
  }
  if (!isPaid(o) && (o.status === "PENDING" || !o.status)) return { label: "Payment pending", tone: "warning" };
  const label = ({ PROCESSING: "Packed", SHIPPED: "Shipped", DELIVERED: "Delivered" } as Record<string, string>)[o.status ?? ""] ?? "Confirmed";
  return { label, tone: o.status === "DELIVERED" ? "success" : "progress" };
}

export type OrderFilter = "all" | "active" | "delivered" | "cancelled";
export const ORDER_FILTERS: { id: OrderFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "active", label: "In progress" },
  { id: "delivered", label: "Delivered" },
  { id: "cancelled", label: "Cancelled" },
];

export function filterOrders<T extends OrderLike>(orders: T[], filter: OrderFilter): T[] {
  if (filter === "all") return orders;
  return orders.filter((o) => {
    if (filter === "cancelled") return o.status === "CANCELLED";
    if (filter === "delivered") return o.status === "DELIVERED";
    return o.status !== "CANCELLED" && o.status !== "DELIVERED";
  });
}
