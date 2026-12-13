import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getToken: vi.fn(),
  toastError: vi.fn(),
  toastSuccess: vi.fn(),
  signOut: vi.fn(),
}));
vi.mock("next-auth/jwt", () => ({ getToken: mocks.getToken }));
vi.mock("next-auth/react", () => ({ signOut: mocks.signOut }));
vi.mock("@/components/ui/sonner", () => ({ toast: { error: mocks.toastError, success: mocks.toastSuccess } }));

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

beforeEach(() => {
  vi.clearAllMocks();
  vi.unstubAllGlobals();
  process.env.NEXT_PUBLIC_API_URL = "https://api.test";
  mocks.getToken.mockResolvedValue({ accessToken: "abc" });
});

describe("cart API routes pass the backend status through", () => {
  it("POST /api/cart returns 401 when the backend says Invalid Token (not 200)", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({ message: "Invalid Token" }, 401)));
    const { POST } = await import("@/app/api/cart/route");
    const res = await POST(new Request("http://x/api/cart", { method: "POST", body: JSON.stringify({ variantId: 1, quantity: 1 }) }));
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ message: "Invalid Token" });
  });

  it("GET /api/cart and PUT /api/cart/items/:id do the same", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({ message: "Invalid Token" }, 401)));
    const { GET } = await import("@/app/api/cart/route");
    expect((await GET(new Request("http://x/api/cart"))).status).toBe(401);
    const { PUT } = await import("@/app/api/cart/items/[variantId]/route");
    const res = await PUT(new Request("http://x", { method: "PUT", body: JSON.stringify({ quantity: 2 }) }), { params: Promise.resolve({ variantId: "5" }) });
    expect(res.status).toBe(401);
  });
});

describe("cart store tells the customer what happened", () => {
  it("on an expired login: shows a message, clears the stale session and opens the login drawer", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({ message: "Invalid Token" }, 401)));
    const { useCartStore } = await import("@/lib/stores/cartStore");
    await useCartStore.getState().addItemToCart({ variantId: 1, quantity: 1 });
    expect(mocks.toastError).toHaveBeenCalledWith(expect.stringMatching(/login again/i));
    expect(mocks.signOut).toHaveBeenCalledWith({ redirect: false });
    const { useLoginUi } = await import("@/lib/stores/loginUiStore");
    expect(useLoginUi.getState().open).toBe(true);
    expect(useLoginUi.getState().message).toMatch(/login again/i);
    expect(mocks.toastSuccess).not.toHaveBeenCalled();
  });

  it("on another failure: shows the backend's reason and does not sign out", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({ message: "Insufficient stock" }, 400)));
    const { useCartStore } = await import("@/lib/stores/cartStore");
    await useCartStore.getState().addItemToCart({ variantId: 1, quantity: 1 });
    expect(mocks.toastError).toHaveBeenCalledWith("Insufficient stock");
    expect(mocks.signOut).not.toHaveBeenCalled();
  });

  it("on success: confirms, then refreshes the cart", async () => {
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) =>
      init?.method === "POST" ? jsonResponse({ ok: true }) : jsonResponse({ id: 1, items: [], totalItems: 0, cartTotal: "0" })
    );
    vi.stubGlobal("fetch", fetchMock);
    const { useCartStore } = await import("@/lib/stores/cartStore");
    await useCartStore.getState().addItemToCart({ variantId: 1, quantity: 1 });
    expect(mocks.toastSuccess).toHaveBeenCalledWith("Added to cart");
    expect(fetchMock).toHaveBeenCalledTimes(2); // add, then one refresh
  });

  it("a failed cart load never puts an error object in the cart", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({ message: "Invalid Token" }, 401)));
    const { useCartStore } = await import("@/lib/stores/cartStore");
    await useCartStore.getState().fetchCart();
    expect(useCartStore.getState().cartData).toBeNull();
  });
});

describe("login session", () => {
  it("expires no later than the backend token (1 day)", async () => {
    const { authOptions } = await import("@/app/api/auth/[...nextauth]/route");
    expect(authOptions.session?.maxAge).toBeLessThanOrEqual(24 * 60 * 60);
  }, 30_000); // importing next-auth is slow when many test files run at once
});
