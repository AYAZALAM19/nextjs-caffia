import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { buildRazorpayOptions, paymentFailureMessage } from "@/lib/razorpay-checkout";

const order = {
  orderId: 7,
  publicOrderCode: "CAF-1",
  razorpayOrderId: "order_A",
  razorpayKeyId: "rzp_test_from_backend",
  amount: 69900,
  currency: "INR",
};

describe("Razorpay checkout options", () => {
  it("opens the modal for the backend's Razorpay order, amount and key", () => {
    const opts = buildRazorpayOptions(order, { onSuccess: vi.fn(), onDismiss: vi.fn() }, "rzp_test_env");
    expect(opts).toMatchObject({ key: "rzp_test_from_backend", order_id: "order_A", amount: 69900, currency: "INR" });
  });

  it("falls back to the public env key when the backend does not send one", () => {
    const opts = buildRazorpayOptions({ ...order, razorpayKeyId: undefined }, { onSuccess: vi.fn(), onDismiss: vi.fn() }, "rzp_test_env");
    expect(opts.key).toBe("rzp_test_env");
  });

  it("passes the three ids Razorpay returns on success through to the caller", () => {
    const onSuccess = vi.fn();
    const opts = buildRazorpayOptions(order, { onSuccess, onDismiss: vi.fn() }, "k");
    opts.handler({ razorpay_payment_id: "pay_1", razorpay_order_id: "order_A", razorpay_signature: "sig" });
    expect(onSuccess).toHaveBeenCalledWith({ razorpay_payment_id: "pay_1", razorpay_order_id: "order_A", razorpay_signature: "sig" });
  });

  it("tells the caller when the customer closes the modal without paying", () => {
    const onDismiss = vi.fn();
    const opts = buildRazorpayOptions(order, { onSuccess: vi.fn(), onDismiss }, "k");
    opts.modal.ondismiss();
    expect(onDismiss).toHaveBeenCalled();
  });

  it("shows Razorpay's reason when a payment fails, and a generic one otherwise", () => {
    expect(paymentFailureMessage({ error: { description: "Card declined by bank" } })).toBe("Card declined by bank");
    expect(paymentFailureMessage({})).toMatch(/payment failed/i);
  });
});

describe("Razorpay secret handling", () => {
  const files = (dir: string): string[] =>
    readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : [join(dir, f)]));

  it("never mentions the key secret anywhere in the Next.js source", () => {
    const src = new URL("../src", import.meta.url);
    const leaks = files(src.pathname.replace(/^\/([A-Za-z]:)/, "$1")).filter((f) =>
      readFileSync(f, "utf8").includes("RAZORPAY_KEY_SECRET")
    );
    expect(leaks).toEqual([]);
  });

  it("checkout page handles failed payments and closed modals", () => {
    const page = readFileSync(new URL("../src/app/(shop)/checkout/page.tsx", import.meta.url), "utf8");
    expect(page).toContain("payment.failed");
    expect(page).toContain("buildRazorpayOptions");
    expect(page).not.toContain('from "node:fs"');
  });
});
