import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { SHIPPING_METHODS } from "@/app/(shop)/checkout/components/ShippingOptions";
import { standardShippingDetails } from "@/lib/site";

vi.mock("next/navigation", () => ({ usePathname: () => "/about", useRouter: () => ({ push: vi.fn() }) }));
vi.mock("next-auth/react", () => ({ useSession: () => ({ status: "unauthenticated" }) }));

const cart = { cartTotal: "500", items: [], totalItems: 1 };
vi.mock("@/lib/stores/cartStore", () => ({
  useCartStore: (select: (state: unknown) => unknown) => select({ cartData: cart, clearCart: vi.fn() }),
}));

const text = (component: ComponentType<any>, props: object = {}) =>
  renderToStaticMarkup(createElement(component, props)).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("₹100 shipping", () => {
  it("is the only delivery option: standard, 3–7 business days, no Express", () => {
    expect(SHIPPING_METHODS).toHaveLength(1);
    expect(SHIPPING_METHODS[0]).toMatchObject({ id: "standard", price: 100 });
    expect(SHIPPING_METHODS[0].description).toContain("3–7");
  });

  it("is what Google is told", () => {
    expect(standardShippingDetails.shippingRate).toMatchObject({ value: 100, currency: "INR" });
  });

  it("is added to the total in the cart summary", async () => {
    const out = text((await import("@/app/(shop)/cart/components/CartOrderSummary")).default);
    expect(out).toMatch(/Shipping ₹100/);
    expect(out).toMatch(/Total ₹600/);
    expect(out).not.toContain("Free");
  });

  it("is shown on a placed order as saved, with the subtotal excluding it", async () => {
    const { orderAmounts } = await import("@/lib/shipping");
    expect(orderAmounts({ total: "699.00", shippingFee: "100.00" })).toEqual({ subtotal: 599, shipping: 100 });
    // Orders placed before shipping was charged
    expect(orderAmounts({ total: "599.00" })).toEqual({ subtotal: 599, shipping: 0 });
  });
});
