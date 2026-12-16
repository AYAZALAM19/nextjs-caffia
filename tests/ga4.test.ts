import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next-auth/react", () => ({ signOut: vi.fn() }));
vi.mock("@/components/ui/sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

const gtag = vi.fn();
let store: Map<string, string>;

const cartLine = (quantity = 2) => ({
  quantity,
  unitPrice: "299.00",
  variantId: 5,
  variant: { id: 5, sku: "HAZ-50", weightGrams: 50, price: "299", product: { name: "Turkish Hazelnut" } },
});

const order = (over: Record<string, unknown> = {}) => ({
  publicOrderCode: "CAF-1",
  paymentStatus: "COMPLETED",
  total: "698.00",
  shippingFee: "100.00",
  shippingName: "Asha Rao",
  shippingPhone: "9999999999",
  shippingLine1: "12 MG Road",
  shippingCity: "Pune",
  items: [{ variantId: 5, sku: "HAZ-50", productName: "Turkish Hazelnut", variantWeightGrams: 50, unitPrice: "299.00", quantity: 2 }],
  ...over,
});

const events = (name: string) => gtag.mock.calls.filter((c) => c[1] === name).map((c) => c[2]);
const load = () => import("@/lib/analytics/ga4");

beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers();
  gtag.mockReset();
  store = new Map();
  vi.stubEnv("NEXT_PUBLIC_GA_ID", "G-TEST");
  vi.stubGlobal("window", { gtag });
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("GA4 ecommerce events", () => {
  it("sends INR, value and items", async () => {
    const { trackEcommerce, itemsFromCart } = await load();
    trackEcommerce("view_cart", itemsFromCart([cartLine()]));
    expect(gtag).toHaveBeenCalledWith("event", "view_cart", {
      currency: "INR",
      value: 598,
      items: [{ item_id: "HAZ-50", item_name: "Turkish Hazelnut", item_variant: "50g", price: 299, quantity: 2 }],
    });
  });

  it("identifies an item by variant id when it has no SKU", async () => {
    const { toItem } = await load();
    expect(toItem({ variantId: 9, sku: null, name: "x", price: "1", quantity: 1 }).item_id).toBe("variant-9");
  });

  it("sends nothing without a GA id, or without items", async () => {
    const { trackEcommerce, itemsFromCart } = await load();
    trackEcommerce("view_cart", []);
    vi.stubEnv("NEXT_PUBLIC_GA_ID", "");
    trackEcommerce("view_cart", itemsFromCart([cartLine()]));
    expect(gtag).not.toHaveBeenCalled();
  });

  it("waits for the GA tag if a page asks before it has loaded", async () => {
    vi.stubGlobal("window", {});
    const { trackEcommerce, itemsFromCart } = await load();
    trackEcommerce("view_item", itemsFromCart([cartLine(1)]));
    (window as any).gtag = gtag;
    vi.advanceTimersByTime(500);
    expect(events("view_item")).toHaveLength(1);
  });
});

describe("GA4 purchase", () => {
  it("fires with the order code and final total, and no personal data", async () => {
    const { rememberPendingPurchase, trackPurchase } = await load();
    rememberPendingPurchase("CAF-1");
    trackPurchase(order());
    expect(events("purchase")).toEqual([
      {
        transaction_id: "CAF-1",
        currency: "INR",
        value: 698,
        shipping: 100,
        items: [{ item_id: "HAZ-50", item_name: "Turkish Hazelnut", item_variant: "50g", price: 299, quantity: 2 }],
      },
    ]);
    expect(JSON.stringify(gtag.mock.calls)).not.toMatch(/Asha|9999999999|MG Road|Pune/);
  });

  it("fires once per order, even when called twice or after a refresh", async () => {
    let ga = await load();
    ga.rememberPendingPurchase("CAF-1");
    ga.trackPurchase(order());
    ga.trackPurchase(order());
    vi.resetModules(); // page refresh: memory is gone, localStorage stays
    ga = await load();
    ga.trackPurchase(order());
    expect(events("purchase")).toHaveLength(1);
  });

  it("fires once when called twice before the GA tag has loaded", async () => {
    vi.stubGlobal("window", {});
    const { rememberPendingPurchase, trackPurchase } = await load();
    rememberPendingPurchase("CAF-1");
    trackPurchase(order());
    trackPurchase(order());
    (window as any).gtag = gtag;
    vi.advanceTimersByTime(1000);
    expect(events("purchase")).toHaveLength(1);
  });

  it("does not fire for an unpaid order, or one not paid in this browser", async () => {
    const { rememberPendingPurchase, trackPurchase } = await load();
    trackPurchase(order({ publicOrderCode: "CAF-OLD" }));
    rememberPendingPurchase("CAF-1");
    trackPurchase(order({ paymentStatus: "PENDING" }));
    trackPurchase(order({ paymentStatus: "FAILED" }));
    expect(events("purchase")).toEqual([]);
  });
});

describe("add_to_cart", () => {
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
  const backend = (quantity: number, writeStatus = 200) =>
    vi.fn(async (_url: string, init?: RequestInit) =>
      init?.method ? json({}, writeStatus) : json({ items: [cartLine(quantity)] })
    );

  it("fires after a successful add, with the quantity added", async () => {
    vi.stubGlobal("fetch", backend(5));
    const { useCartStore } = await import("@/lib/stores/cartStore");
    await useCartStore.getState().addItemToCart({ variantId: 5, quantity: 3 });
    expect(events("add_to_cart")).toEqual([
      expect.objectContaining({ value: 897, items: [expect.objectContaining({ item_id: "HAZ-50", quantity: 3 })] }),
    ]);
  });

  it("does not fire when the add fails", async () => {
    vi.stubGlobal("fetch", backend(1, 409));
    const { useCartStore } = await import("@/lib/stores/cartStore");
    await useCartStore.getState().addItemToCart({ variantId: 5, quantity: 1 });
    expect(events("add_to_cart")).toEqual([]);
  });

  it("fires for the + button, but not for the - button", async () => {
    const { useCartStore } = await import("@/lib/stores/cartStore");
    useCartStore.setState({ cartData: { items: [cartLine(2)] } as any });
    vi.stubGlobal("fetch", backend(3));
    await useCartStore.getState().updateItemQuantity(5, 3);
    vi.stubGlobal("fetch", backend(2));
    await useCartStore.getState().updateItemQuantity(5, 2);
    expect(events("add_to_cart")).toEqual([expect.objectContaining({ value: 299 })]);
  });
});
