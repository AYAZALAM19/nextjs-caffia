import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  addGuestLine, clearGuestCart, guestToCartData, readGuestCart, removeGuestLine, setGuestQuantity, toMergePayload,
} from "@/lib/guest-cart";

const memory = () => {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
};
const line = (variantId: number, quantity = 1, price = "199") => ({
  variantId, quantity, sku: `SKU-${variantId}`, name: "Extra Strong", slug: "extra-strong", category: "THE BOLD ONE",
  imageUrl: "https://img/x.jpg", weightGrams: 50, price,
});

beforeEach(() => vi.stubGlobal("localStorage", memory()));

describe("guest cart storage", () => {
  it("adds a line and adds up the quantity of the same variant", () => {
    addGuestLine(line(1, 1));
    addGuestLine(line(1, 2));
    addGuestLine(line(2, 1));
    expect(readGuestCart().map((l) => [l.variantId, l.quantity])).toEqual([[1, 3], [2, 1]]);
  });

  it("sets quantity, removes at zero, clears", () => {
    addGuestLine(line(1, 2));
    setGuestQuantity(1, 5);
    expect(readGuestCart()[0].quantity).toBe(5);
    setGuestQuantity(1, 0);
    expect(readGuestCart()).toEqual([]);
    addGuestLine(line(1));
    addGuestLine(line(2));
    removeGuestLine(1);
    expect(readGuestCart().map((l) => l.variantId)).toEqual([2]);
    clearGuestCart();
    expect(readGuestCart()).toEqual([]);
  });

  it("ignores broken storage content and survives blocked storage", () => {
    localStorage.setItem("caffia_guest_cart", "{not json");
    expect(readGuestCart()).toEqual([]);
    localStorage.setItem("caffia_guest_cart", JSON.stringify([{ variantId: "x", quantity: -1 }, line(3)]));
    expect(readGuestCart().map((l) => l.variantId)).toEqual([3]);
    vi.stubGlobal("localStorage", { getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("blocked"); }, removeItem: () => {} });
    expect(readGuestCart()).toEqual([]);
    expect(() => addGuestLine(line(1))).not.toThrow();
  });

  it("sends only variantId and quantity to the server", () => {
    expect(toMergePayload([line(1, 2), line(4, 1)] as any)).toEqual({ items: [{ variantId: 1, quantity: 2 }, { variantId: 4, quantity: 1 }] });
  });

  it("looks like the server cart to the cart page and header", () => {
    expect(guestToCartData([])).toBeNull();
    const cart = guestToCartData([line(1, 2, "199"), line(2, 1, "399")] as any)!;
    expect(cart.totalItems).toBe(3);
    expect(cart.cartTotal).toBe("797");
    expect(cart.items[0]).toMatchObject({ variantId: 1, quantity: 2, itemTotal: "398", unitPrice: "199" });
    expect(cart.items[0].variant.product).toMatchObject({ name: "Extra Strong", slug: "extra-strong" });
  });
});
