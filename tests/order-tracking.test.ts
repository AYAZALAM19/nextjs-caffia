import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { trackOrder } from "@/lib/order-tracking";

const states = (o: ReturnType<typeof trackOrder>) => o.steps.map((s) => `${s.label}:${s.state}`);

describe("trackOrder", () => {
  it("a freshly paid order is confirmed and waiting to be packed", () => {
    const t = trackOrder({ status: "CONFIRMED", paymentStatus: "COMPLETED" });
    expect(t.headline).toBe("Order confirmed");
    expect(states(t)).toEqual(["Order placed:done", "Confirmed:current", "Packed:todo", "Shipped:todo", "Delivered:todo"]);
  });
  it("moves through packing and shipping", () => {
    expect(states(trackOrder({ status: "PROCESSING", paymentStatus: "COMPLETED" }))).toEqual(["Order placed:done", "Confirmed:done", "Packed:current", "Shipped:todo", "Delivered:todo"]);
    const shipped = trackOrder({ status: "SHIPPED", paymentStatus: "COMPLETED" });
    expect(shipped.headline).toBe("On the way");
    expect(states(shipped).slice(-2)).toEqual(["Shipped:current", "Delivered:todo"]);
  });
  it("a delivered order has every step done", () => {
    const t = trackOrder({ status: "DELIVERED", paymentStatus: "COMPLETED" });
    expect(t.steps.every((s) => s.state === "done")).toBe(true);
    expect(t.tone).toBe("success");
  });
  it("an unpaid order says payment is pending and shows no delivery steps", () => {
    const t = trackOrder({ status: "PENDING", paymentStatus: "PENDING" });
    expect(t.headline).toBe("Payment pending");
    expect(t.tone).toBe("warning");
    expect(t.steps).toEqual([]);
  });
  it("a cancelled order says so, even if it was paid", () => {
    const t = trackOrder({ status: "CANCELLED", paymentStatus: "COMPLETED" });
    expect(t.headline).toBe("Cancelled");
    expect(t.tone).toBe("danger");
    expect(t.steps).toEqual([]);
  });
  it("unknown values do not crash", () => {
    expect(() => trackOrder({ status: "SOMETHING_NEW", paymentStatus: undefined })).not.toThrow();
  });
});

describe("order detail page", () => {
  const page = readFileSync(new URL("../src/app/(shop)/profile/orders/[id]/page.tsx", import.meta.url), "utf8");
  it("shows the customer's real order, not sample data", () => {
    expect(page).not.toContain("John Doe");
    expect(page).not.toContain("getOrderDetails");
    expect(page).toContain("/api/orders/thankyou");
    expect(page).toContain("trackOrder");
  });
});

import { filterOrders, itemsLabel, orderBadge } from "@/lib/order-tracking";

describe("order list helpers", () => {
  const paid = (status: string) => ({ status, paymentStatus: "COMPLETED" });
  const orders = [
    paid("CONFIRMED"), paid("SHIPPED"), paid("DELIVERED"),
    { status: "CANCELLED", paymentStatus: "PENDING" },
    { status: "CANCELLED", paymentStatus: "COMPLETED" },
    { status: "PENDING", paymentStatus: "PENDING" },
  ];
  it("says 1 item, 2 items", () => {
    expect(itemsLabel(1)).toBe("1 item");
    expect(itemsLabel(2)).toBe("2 items");
    expect(itemsLabel(0)).toBe("0 items");
  });
  it("badge names the real situation", () => {
    expect(orderBadge(paid("CONFIRMED")).label).toBe("Confirmed");
    expect(orderBadge(paid("PROCESSING")).label).toBe("Packed");
    expect(orderBadge(paid("SHIPPED")).label).toBe("Shipped");
    expect(orderBadge(paid("DELIVERED")).label).toBe("Delivered");
    expect(orderBadge({ status: "PENDING", paymentStatus: "PENDING" }).label).toBe("Payment pending");
    // a checkout that was abandoned and closed is not a cancelled purchase
    expect(orderBadge({ status: "CANCELLED", paymentStatus: "PENDING" }).label).toBe("Not completed");
    expect(orderBadge({ status: "CANCELLED", paymentStatus: "COMPLETED" }).label).toBe("Cancelled");
  });
  it("filters", () => {
    expect(filterOrders(orders, "all")).toHaveLength(6);
    expect(filterOrders(orders, "active")).toHaveLength(3); // confirmed, shipped, payment pending
    expect(filterOrders(orders, "delivered")).toHaveLength(1);
    expect(filterOrders(orders, "cancelled")).toHaveLength(2);
  });
});

describe("account pages", () => {
  const read = (p: string) => readFileSync(new URL(`../src/app/(shop)/profile/${p}`, import.meta.url), "utf8");
  it("the orders list uses the shared helpers (no '1 Items')", () => {
    const src = read("orders/page.tsx");
    expect(src).toContain("itemsLabel");
    expect(src).toContain("filterOrders");
    expect(src).not.toMatch(/\} Items/);
  });
  it("addresses can be made the default", () => {
    expect(read("addresses/page.tsx")).toMatch(/isDefault:\s*true/);
  });
});
