import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { checkoutBlocker, createSubmitGuard } from "@/lib/checkout-guard";
import { cartSignature, clearPendingPayment, loadPendingPayment, pendingMatchesCart, savePendingPayment } from "@/lib/pending-payment";
import { wantsReviewForm } from "@/lib/review-link";
import { normalizeShippingConfig } from "@/lib/shipping-config";
import { SHIPPING_FEE } from "@/lib/shipping";
import { useLoginUi } from "@/lib/stores/loginUiStore";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const memory = () => {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
};
const order = { orderId: 5, publicOrderCode: "CAF-1", razorpayOrderId: "order_A", amount: 29900, currency: "INR" };
const items = [{ variantId: 2, quantity: 1 }, { variantId: 1, quantity: 2 }];

describe("test 10: Continue to Payment without an address", () => {
  it("names the reason with the shared error codes", () => {
    expect(checkoutBlocker({ addressId: null, itemCount: 2 })).toBe("ADDRESS_REQUIRED");
    expect(checkoutBlocker({ addressId: 4, itemCount: 0 })).toBe("CART_EMPTY");
    expect(checkoutBlocker({ addressId: 4, itemCount: 1 })).toBeNull();
  });

  it("the checkout form shows what is wrong instead of staying silent", () => {
    const page = read("src/app/(shop)/checkout/page.tsx");
    expect(page).toMatch(/handleSubmit\(OnSubmit,\s*onInvalid\)/);
  });

  it("saving an address does not also submit the checkout form around it", () => {
    expect(read("src/components/AddressForm.tsx")).toContain("stopPropagation");
  });
});

describe("test 4: pressing Continue to Payment again and again", () => {
  it("lets only the first press through until the payment window is closed", () => {
    const guard = createSubmitGuard();
    expect([1, 2, 3, 4, 5].map(() => guard.acquire())).toEqual([true, false, false, false, false]);
    guard.release();
    expect(guard.acquire()).toBe(true);
  });
});

describe("tests 2 and 3: retry after cancel, also after a refresh", () => {
  beforeEach(() => vi.stubGlobal("sessionStorage", memory()));

  it("remembers the unpaid order for this tab", () => {
    expect(loadPendingPayment()).toBeNull();
    savePendingPayment(order, items);
    expect(loadPendingPayment()).toMatchObject({ order, signature: cartSignature(items) });
    clearPendingPayment();
    expect(loadPendingPayment()).toBeNull();
  });

  it("the signature ignores the order of lines", () => {
    expect(cartSignature(items)).toBe(cartSignature([...items].reverse()));
  });

  it("offers the saved order only while the cart is empty or unchanged", () => {
    savePendingPayment(order, items);
    const pending = loadPendingPayment()!;
    expect(pendingMatchesCart(pending, [])).toBe(true);
    expect(pendingMatchesCart(pending, items)).toBe(true);
    expect(pendingMatchesCart(pending, [{ variantId: 1, quantity: 3 }])).toBe(false);
  });

  it("drops a saved order that is too old to pay", () => {
    savePendingPayment(order, items);
    const raw = JSON.parse(sessionStorage.getItem("caffia_pending_payment")!);
    raw.savedAt = Date.now() - 1000 * 60 * 60 * 25;
    sessionStorage.setItem("caffia_pending_payment", JSON.stringify(raw));
    expect(loadPendingPayment()).toBeNull();
  });

  it("never says the customer was not charged", () => {
    const page = read("src/app/(shop)/checkout/page.tsx");
    expect(page).not.toMatch(/not been charged|haven't been charged|no money/i);
  });
});

describe("login only at checkout", () => {
  it("the drawer can remember where to go after login", () => {
    useLoginUi.getState().show("Please login to continue to payment.", "/checkout");
    expect(useLoginUi.getState()).toMatchObject({ open: true, redirectTo: "/checkout" });
    useLoginUi.getState().close();
    expect(useLoginUi.getState()).toMatchObject({ open: false, redirectTo: null });
  });

  it("add to cart no longer asks for a login, and register does not send people home", () => {
    expect(read("src/components/ProductDetails.tsx")).not.toContain("Please login to add items to cart");
    expect(read("src/components/auth/RegisterForm.tsx")).not.toMatch(/router\.push\(['"]\/['"]\)/);
  });
});

describe("shipping charge", () => {
  it("uses the backend's value and falls back to the known fee", () => {
    expect(normalizeShippingConfig({ fee: 120, currency: "INR" })).toEqual({ fee: 120, currency: "INR" });
    expect(normalizeShippingConfig({ fee: "150" })).toEqual({ fee: 150, currency: "INR" });
    for (const bad of [null, {}, { fee: -1 }, { fee: "abc" }, "x"]) expect(normalizeShippingConfig(bad)).toEqual({ fee: SHIPPING_FEE, currency: "INR" });
  });

  it("is shown on the product page", () => {
    expect(read("src/components/ProductDetails.tsx")).toMatch(/useShippingFee/);
  });
});

describe("?review=1", () => {
  it("opens the review form only for review=1", () => {
    expect(wantsReviewForm("?review=1&utm_source=qr&utm_medium=pack_card")).toBe(true);
    for (const s of ["", "?review=0", "?review=yes", "?utm_source=qr"]) expect(wantsReviewForm(s)).toBe(false);
  });
});

describe("cart summary", () => {
  it("has no made-up tax line", () => {
    const summary = read("src/app/(shop)/cart/components/CartOrderSummary.tsx");
    expect(summary).not.toMatch(/Tax \(5%\)/);
    expect(summary).not.toContain("₹125");
  });
});

describe("login from the cart", () => {
  it("the drawer's login form does not close the drawer itself (that wiped the checkout redirect)", () => {
    const host = read("src/components/auth/LoginDrawerHost.tsx");
    expect(host).not.toMatch(/onSuccess=\{close\}/);
  });
  it("checkout summary shows no made-up tax line", () => {
    expect(read("src/app/(shop)/checkout/components/CheckoutOrderSummary.tsx")).not.toContain("Estimated Tax");
  });
});

describe("removing items", () => {
  it("the checkout summary lets the customer remove an item without going back to the cart", () => {
    const src = read("src/app/(shop)/checkout/components/CheckoutOrderSummary.tsx");
    expect(src).toContain("removItemFromCart");
    expect(src).toMatch(/type="button"[^>]*\n?[^>]*Remove|Remove/);
  });
});

describe("quantity on the checkout page", () => {
  it("the summary has plus and minus so the customer can change how many", () => {
    const src = read("src/app/(shop)/checkout/components/CheckoutOrderSummary.tsx");
    expect(src).toContain("updateItemQuantity");
    expect(src).toContain('aria-label="Decrease quantity"');
    expect(src).toContain('aria-label="Increase quantity"');
  });
});

describe("saved order shown after the server emptied the cart", () => {
  it("keeps the items it was made for, so the page can still show what is being paid", () => {
    const order = { orderId: 5, publicOrderCode: "CAF-5", razorpayOrderId: "order_x", amount: 49800, currency: "INR" };
    const shown = [{ variantId: 1, quantity: 2, itemTotal: "398", variant: { product: { name: "Extra Strong" } } }];
    savePendingPayment(order, [{ variantId: 1, quantity: 2 }], shown);
    expect(loadPendingPayment()?.items).toEqual(shown);
  });
  it("the checkout page shows them read-only when the cart is empty", () => {
    const page = read("src/app/(shop)/checkout/page.tsx");
    expect(page).toContain("readOnly");
    expect(read("src/app/(shop)/checkout/components/CheckoutOrderSummary.tsx")).toContain("readOnly");
  });
});

describe("thank-you page", () => {
  it("Track Order opens the order page, not a dead # link", () => {
    const page = read("src/app/(shop)/thank-you/page.tsx");
    expect(page).not.toMatch(/href="#"/);
    expect(page).toContain("/profile/orders/");
  });
});

describe("thank-you page content", () => {
  const page = () => read("src/app/(shop)/thank-you/page.tsx");
  it("states the same delivery time as checkout and the policy pages (3–7 business days)", () => {
    expect(page()).not.toContain("5–7");
    expect(page()).toContain("3–7 business days");
  });
  it("does not print a placeholder where an email address should be", () => {
    expect(page()).not.toContain("your registered email");
  });
  it("shows what happens next", () => {
    expect(page()).toContain("What happens next");
  });
});

describe("one shipping charge everywhere", () => {
  it("product page, cart and checkout all read the same hook, none keeps its own number", () => {
    for (const file of [
      "src/components/ProductDetails.tsx",
      "src/app/(shop)/cart/components/CartOrderSummary.tsx",
      "src/app/(shop)/checkout/page.tsx",
    ]) {
      const src = read(file);
      expect(src, file).toContain("useShippingFee");
      expect(src, file).not.toMatch(/SHIPPING_FEE\b/);
    }
  });
});
