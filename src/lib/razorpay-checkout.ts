// Razorpay Standard Checkout helpers. Order banana aur signature verify karna backend karta hai
// (key secret sirf wahin hai); yahan sirf modal ke options aur script loading hai.

export type CheckoutOrder = {
  orderId: number;
  publicOrderCode: string;
  razorpayOrderId: string;
  razorpayKeyId?: string;
  amount: number; // paise
  currency: string;
};

export type RazorpaySuccess = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};

type Handlers = {
  onSuccess: (payment: RazorpaySuccess) => void;
  onDismiss: () => void;
};

export function buildRazorpayOptions(order: CheckoutOrder, handlers: Handlers, fallbackKey?: string) {
  return {
    // Backend wahi key bhejta hai jisse order bana; mismatch se modal "invalid order" deta hai
    key: order.razorpayKeyId || fallbackKey,
    amount: order.amount,
    currency: order.currency,
    name: "Caffia Coffee",
    description: "Order Payment",
    order_id: order.razorpayOrderId,
    handler: (payment: RazorpaySuccess) => handlers.onSuccess(payment),
    modal: { ondismiss: () => handlers.onDismiss() },
    theme: { color: "#000000" },
  };
}

export function paymentFailureMessage(response: { error?: { description?: string } }) {
  return response?.error?.description || "Payment failed. Please try again.";
}

let scriptPromise: Promise<boolean> | null = null;

// Script ek hi baar load ho, chahe "Place order" kitni baar dabaya jaye
export function loadRazorpayScript(): Promise<boolean> {
  if (typeof window !== "undefined" && (window as any).Razorpay) return Promise.resolve(true);
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => {
      scriptPromise = null;
      resolve(false);
    };
    document.body.appendChild(script);
  });
  return scriptPromise;
}
