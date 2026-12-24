"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import CheckoutOrderSummary from "./components/CheckoutOrderSummary";
import { useSession } from "next-auth/react";
import AddressSelector from "@/components/AddressSelector";
import ShippingOptions, {
  SHIPPING_METHODS,
} from "./components/ShippingOptions";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  checkoutSchema,
  CheckoutFormData,
} from "@/lib/checkout-validation-shema/checkout-schema";

import { useRouter } from "next/navigation";
import { useCartStore } from "@/lib/stores/cartStore";
import { toast } from "sonner";
import {
  buildRazorpayOptions,
  loadRazorpayScript,
  paymentFailureMessage,
  type CheckoutOrder,
  type RazorpaySuccess,
} from "@/lib/razorpay-checkout";
import { itemsFromCart, rememberPendingPurchase, trackEcommerce } from "@/lib/analytics/ga4";
import { useTrackOnce } from "@/lib/analytics/use-track-once";
import { checkoutBlocker, createSubmitGuard } from "@/lib/checkout-guard";
import { clearPendingPayment, loadPendingPayment, pendingMatchesCart, savePendingPayment } from "@/lib/pending-payment";
import { useShippingFee } from "@/lib/use-shipping-fee";
import { useLoginUi } from "@/lib/stores/loginUiStore";
import Link from "next/link";

const ADDRESS_MESSAGE = "Please add or select a delivery address to continue.";
const NOT_CONFIRMED =
  "Payment was not completed. We have not received a confirmation yet. Your order is saved. Tap Pay again to try again.";

export default function Checkout() {
  const router = useRouter();
  const status = useSession().status;
  const cartData = useCartStore((state) => state.cartData);
  const cart = cartData?.items || [];
  const fetchCart = useCartStore((state) => state.fetchCart);
  const { clearCart } = useCartStore();
  const shippingFee = useShippingFee();
  // Default to first method (Standard)
  const [selectedMethod, setSelectedMethod] = useState(SHIPPING_METHODS[0]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [addressError, setAddressError] = useState<string | null>(null);
  const [addressSignal, setAddressSignal] = useState(0);
  const [busy, setBusy] = useState(false);
  const [hasPending, setHasPending] = useState(false);
  // What the saved order is for, shown while the server cart is empty
  const [savedItems, setSavedItems] = useState<any[]>([]);
  // One checkout at a time, also while the payment window is open
  const guard = useRef(createSubmitGuard()).current;

  const {
    handleSubmit,
    setValue, // ye setter react-hook-form se nikala
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
  });

  const handleAddressSelect = useCallback((id: number) => {
    setSelectedAddressId(id);
    setValue("addressId", id);
    setAddressError(null);
  }, [setValue]);

  // The cart shown here must be the server's, not a copy from before the last attempt
  useEffect(() => {
    if (status === "authenticated") fetchCart();
  }, [status, fetchCart]);
  // Pay again applies only while the cart is the one the saved order was made for
  const cartKey = cart.map((i) => `${i.variantId}:${i.quantity}`).join(",");
  useEffect(() => {
    const pending = loadPendingPayment();
    setHasPending(!!pending && pendingMatchesCart(pending, cart.map((i) => ({ variantId: i.variantId, quantity: i.quantity }))));
    setSavedItems(pending?.items ?? []);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartKey]);

  useTrackOnce(cart.length > 0 ? "checkout" : null, () => trackEcommerce("begin_checkout", itemsFromCart(cart)));

  const lines = cart.map((i) => ({ variantId: i.variantId, quantity: i.quantity }));

  function endAttempt(message?: string) {
    guard.release();
    setBusy(false);
    if (message) toast.info(message);
    // Order creation empties the server cart; show what the server really holds
    fetchCart();
    const saved = loadPendingPayment();
    setHasPending(!!saved);
    setSavedItems(saved?.items ?? []);
  }

  function showError(message: string) {
    guard.release();
    setBusy(false);
    toast.error(message);
  }

  async function openPayment(orderData: CheckoutOrder, gaItems: ReturnType<typeof itemsFromCart>) {
    let paymentInfoTracked = false;
    // Razorpay's modal only tells us a method was submitted when the payment succeeds or fails
    const trackPaymentInfo = () => {
      if (paymentInfoTracked) return;
      paymentInfoTracked = true;
      trackEcommerce("add_payment_info", gaItems);
    };

    const options = buildRazorpayOptions(orderData, {
      // Closing the window proves nothing either way: say so, keep the order for Pay again
      onDismiss: () => endAttempt(NOT_CONFIRMED),
      onSuccess: async (paymentResponse: RazorpaySuccess) => {
        trackPaymentInfo();
        try {
          const verifyRes = await fetch('/api/checkout/verify', {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId: orderData.orderId,
              razorpayPaymentId: paymentResponse.razorpay_payment_id,
              razorpayOrderId: paymentResponse.razorpay_order_id,
              razorpaySignature: paymentResponse.razorpay_signature
            })
          });
          const verifyData = await verifyRes.json().catch(() => ({}));

          if (verifyRes.ok) {
            toast.success("Payment Successful!");
            // The thank-you page sends `purchase` for this order, once
            rememberPendingPurchase(orderData.publicOrderCode);
            clearPendingPayment();
            useCartStore.setState({
              orderPlaced: true,
              lastOrder: orderData
            });
            clearCart();
            router.push(`/thank-you?orderId=${orderData.publicOrderCode}`);
          } else {
            endAttempt(verifyData.message || "We could not confirm your payment yet. Please do not pay twice; tap Pay again and we will check first.");
          }
        } catch (error) {
          endAttempt("We could not confirm your payment yet. Please do not pay twice; tap Pay again and we will check first.");
        }
      },
    }, process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID);

    const paymentObject = new (window as any).Razorpay(options);
    // Card decline, UPI timeout waghera: modal khula rehta hai (customer retry kar sakta hai), hum reason dikha dete hain
    paymentObject.on("payment.failed", (response: any) => {
      trackPaymentInfo();
      toast.error(paymentFailureMessage(response));
    });
    paymentObject.open();
  }

  // Was this saved order paid after all (for example the tab closed right after paying)?
  async function isAlreadyPaid(publicOrderCode: string) {
    try {
      const res = await fetch(`/api/orders/thankyou?orderId=${encodeURIComponent(publicOrderCode)}`);
      if (!res.ok) return false;
      const data = await res.json();
      return data?.paymentStatus === "COMPLETED" || data?.paymentStatus === "paid";
    } catch {
      return false;
    }
  }

  // Shown instead of failing silently when the form is not valid
  function onInvalid() {
    setAddressError(ADDRESS_MESSAGE);
    setAddressSignal((n) => n + 1);
  }

  async function OnSubmit() {
    const pending = loadPendingPayment();
    const reusePending = !!pending && pendingMatchesCart(pending, lines);
    const blocked = checkoutBlocker({ addressId: selectedAddressId, itemCount: reusePending ? 1 : cart.length });
    if (blocked === "ADDRESS_REQUIRED") {
      onInvalid();
      return;
    }
    if (blocked === "CART_EMPTY") {
      toast.error("Your cart is empty. Add a coffee to continue.");
      return;
    }
    if (!guard.acquire()) return;
    setBusy(true);

    try{
      const res = await loadRazorpayScript();
      if (!res) {
        showError("Razorpay SDK failed to load");
        return;
      }

      // Taken before the order is placed, which empties the cart on the backend
      const gaItems = itemsFromCart(cart);

      if (reusePending && pending) {
        // Pay again: the same order, never a second one
        if (await isAlreadyPaid(pending.order.publicOrderCode)) {
          clearPendingPayment();
          clearCart();
          router.push(`/thank-you?orderId=${pending.order.publicOrderCode}`);
          return;
        }
        await openPayment(pending.order, gaItems);
        return;
      }

      const response = await fetch('/api/checkout', {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          addressId: selectedAddressId
        })
      })
      const result = await response.json() as any;
      if(!response.ok){
        if (result?.code === "ADDRESS_REQUIRED") onInvalid();
        showError(result.message || "Failed to place order");
        fetchCart();
        return;
      }

      const orderData: CheckoutOrder = result.data || result;
      savePendingPayment(orderData, lines, cart);
      await openPayment(orderData, gaItems);
    }
    catch(error){
      console.error("Checkout error:", error);
      showError("Something went wrong!");
    }
  }

  if (status === "unauthenticated") {
    return (
      <div className="page-container py-12 text-center">
        <p className="mb-4 text-gray-700">Please login to continue to payment. Your cart is saved.</p>
        <button
          type="button"
          onClick={() => useLoginUi.getState().show("Please login to continue to payment.", "/checkout")}
          className="rounded-lg bg-caffia px-6 py-3 font-semibold text-white"
        >
          Login to continue
        </button>
      </div>
    );
  }

  // Old backends empty the cart when the order is made: show the saved order instead of an empty page
  const showSaved = hasPending && cart.length === 0 && savedItems.length > 0;
  const savedSubtotal = savedItems.reduce((sum, i) => sum + (Number(i.itemTotal) || Number(i.unitPrice) * i.quantity || 0), 0);
  const emptyAndNothingToPay = cart.length === 0 && !hasPending && status === "authenticated";
  if (emptyAndNothingToPay) {
    return (
      <div className="page-container py-12 text-center">
        <p className="mb-4 text-gray-700">Your cart is empty.</p>
        <Link href="/product" className="rounded-lg bg-caffia px-6 py-3 font-semibold text-white">
          View Coffee Collection
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="page-container py-4 md:py-6">
        {hasPending && (
          <p role="status" className="mb-4 rounded-lg bg-crema px-4 py-3 text-sm font-medium text-espresso">
            Your order is saved but payment is not confirmed yet. Tap Pay again to complete it.
          </p>
        )}
        <form onSubmit={handleSubmit(OnSubmit, onInvalid)}>
          <div className="flex flex-col lg:flex-row gap-6 md:gap-8 items-start">
            {/* LEFT SIDE: Form (8 columns on large screens) */}
            <div className="w-full lg:w-[65%] space-y-4 md:space-y-6">
              <div className="bg-white p-4 md:p-5 rounded-lg md:rounded-2xl shadow-sm border border-gray-50">
                <AddressSelector onSelect={handleAddressSelect} error={addressError} openSignal={addressSignal} />
              </div>

              {/* Shipping Options Section */}
              <div className="bg-white p-4 md:p-5 rounded-lg md:rounded-2xl shadow-sm border border-gray-50">
                <ShippingOptions
                  fee={shippingFee}
                  selectedMethodId={selectedMethod.id}
                  onSelect={setSelectedMethod}
                />
              </div>
            </div>

            {/* RIGHT SIDE: Summary (4 columns - Sticky) */}
            <div className="w-full lg:w-[35%] lg:sticky lg:top-6">
              <div className="bg-white p-4 md:p-5 rounded-lg md:rounded-2xl border border-gray-100 shadow-sm">
                <CheckoutOrderSummary
                  shippingCost={shippingFee}
                  {...(showSaved ? { items: savedItems, subtotal: savedSubtotal, readOnly: true } : {})}
                  isSubmitting={busy}
                  submitLabel={hasPending ? "Pay again" : "Continue to Payment"}
                />
              </div>
            </div>
          </div>
        </form>
      </div>
    </>
  );
}
