import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next-auth/react", () => ({ signOut: vi.fn() }));
const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn(), info: vi.fn() }));
vi.mock("@/components/ui/sonner", () => ({ toast }));

import { useCartStore } from "@/lib/stores/cartStore";
import { addGuestLine, readGuestCart } from "@/lib/guest-cart";

const memory = () => {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
};
const snapshot = (variantId: number) => ({ name: "Extra Strong", slug: "extra-strong", category: "THE BOLD ONE", imageUrl: null, weightGrams: 50, price: "199", sku: `S${variantId}` });
const guestLine = (variantId: number, quantity = 1) => ({ variantId, quantity, ...snapshot(variantId) });
const reply = (status: number, body: unknown = {}) => new Response(JSON.stringify(body), { status });
const cart = () => useCartStore.getState();

beforeEach(() => {
  vi.stubGlobal("localStorage", memory());
  vi.clearAllMocks();
  useCartStore.setState({ cartData: null, authenticated: null } as any);
});

describe("guest add to cart", () => {
  it("works without login: stored locally, count updates, no login toast, no server call", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    cart().setAuthenticated(false);
    await cart().addItemToCart({ variantId: 1, quantity: 2, snapshot: snapshot(1) });
    expect(fetch).not.toHaveBeenCalled();
    expect(readGuestCart()).toMatchObject([{ variantId: 1, quantity: 2 }]);
    expect(cart().cartData?.totalItems).toBe(2);
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("changes and removes guest lines", async () => {
    cart().setAuthenticated(false);
    await cart().addItemToCart({ variantId: 1, quantity: 1, snapshot: snapshot(1) });
    await cart().updateItemQuantity(1, 4);
    expect(cart().cartData?.totalItems).toBe(4);
    await cart().removItemFromCart(1);
    expect(cart().cartData).toBeNull();
    expect(readGuestCart()).toEqual([]);
  });

  it("hydrates the guest cart from storage", () => {
    addGuestLine(guestLine(7, 3));
    cart().setAuthenticated(false);
    expect(cart().cartData?.totalItems).toBe(3);
  });
});

describe("merging the guest cart after login", () => {
  it("sends it to the merge endpoint and clears storage only after success", async () => {
    addGuestLine(guestLine(1, 2));
    cart().setAuthenticated(true);
    const calls: string[] = [];
    vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
      calls.push(`${init?.method ?? "GET"} ${url}`);
      if (url === "/api/cart/merge") {
        expect(JSON.parse(init!.body as string)).toEqual({ items: [{ variantId: 1, quantity: 2 }] });
        expect(readGuestCart()).toHaveLength(1); // still there while the request runs
        return reply(200);
      }
      return reply(200, { items: [], totalItems: 0, cartTotal: "0" });
    }));
    await cart().mergeGuestCart();
    expect(readGuestCart()).toEqual([]);
    expect(calls).toContain("GET /api/cart");
  });

  it("keeps the guest cart when the merge fails", async () => {
    addGuestLine(guestLine(1, 2));
    cart().setAuthenticated(true);
    vi.stubGlobal("fetch", vi.fn(async (url: string) => (url === "/api/cart/merge" ? reply(500) : reply(200, { items: [] }))));
    await cart().mergeGuestCart();
    expect(readGuestCart()).toHaveLength(1);
  });

  it("falls back to adding line by line while the backend has no merge endpoint, keeping failed lines", async () => {
    addGuestLine(guestLine(1, 2));
    addGuestLine(guestLine(2, 1));
    cart().setAuthenticated(true);
    const added: number[] = [];
    vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
      if (url === "/api/cart/merge") return reply(404);
      if (url === "/api/cart" && init?.method === "POST") {
        const body = JSON.parse(init.body as string);
        if (body.variantId === 2) return reply(409, { message: "insufficient stock" });
        added.push(body.variantId);
        return reply(200);
      }
      return reply(200, { items: [] });
    }));
    await cart().mergeGuestCart();
    expect(added).toEqual([1]);
    expect(readGuestCart().map((l) => l.variantId)).toEqual([2]);
  });

  it("merges once even when called twice at the same time", async () => {
    addGuestLine(guestLine(1, 1));
    cart().setAuthenticated(true);
    const fetch = vi.fn(async (url: string) => (url === "/api/cart/merge" ? reply(200) : reply(200, { items: [] })));
    vi.stubGlobal("fetch", fetch);
    await Promise.all([cart().mergeGuestCart(), cart().mergeGuestCart()]);
    expect(fetch.mock.calls.filter(([u]) => u === "/api/cart/merge")).toHaveLength(1);
  });

  it("does nothing when there is no guest cart", async () => {
    cart().setAuthenticated(true);
    const fetch = vi.fn(async (_url?: string) => reply(200, { items: [] }));
    vi.stubGlobal("fetch", fetch);
    await cart().mergeGuestCart();
    expect(fetch.mock.calls.filter(([u]) => u === "/api/cart/merge")).toHaveLength(0);
  });
});

describe("reading the cart while a merge is running", () => {
  it("waits for the merge, so the customer never sees an empty cart in between", async () => {
    addGuestLine(guestLine(1, 2));
    cart().setAuthenticated(true);
    const order: string[] = [];
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
      if (url === "/api/cart/merge") { order.push("merge-start"); await gate; order.push("merge-end"); return reply(200); }
      order.push("GET " + url);
      return reply(200, { items: [], totalItems: 0, cartTotal: "0" });
    }));
    const merging = cart().mergeGuestCart();
    const reading = cart().fetchCart();
    await new Promise((r) => setTimeout(r, 10));
    expect(order).toEqual(["merge-start"]);
    release();
    await Promise.all([merging, reading]);
    expect(order.indexOf("GET /api/cart")).toBeGreaterThan(order.indexOf("merge-end"));
  });
});
