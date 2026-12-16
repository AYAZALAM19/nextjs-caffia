"use client";

import React, { useEffect, useState, useCallback } from "react";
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

export default function Checkout() {
  const router = useRouter();
  const status = useSession().status;
  const cartData = useCartStore((state) => state.cartData);
  const cart = cartData?.items || [];
  const { placeOrder, orderPlaced, clearCart } = useCartStore();
  // Default to first method (Standard)
  const [selectedMethod, setSelectedMethod] = useState(SHIPPING_METHODS[0]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);

  // Removed the useEffect that was forcefully pushing to home

  const {
    register,
    handleSubmit,
    setValue, // ye setter react-hook-form se nikala
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
  });

  const handleAddressSelect = useCallback((id: number) => {
    setSelectedAddressId(id);
    setValue("addressId", id);
  }, [setValue]);

  useTrackOnce(cart.length > 0 ? "checkout" : null, () => trackEcommerce("begin_checkout", itemsFromCart(cart)));

  async function OnSubmit(formData: CheckoutFormData) {
    if (!selectedAddressId) {
      toast.error("Please select a shipping address");
      return;
    }

    try{
      const res = await loadRazorpayScript();
      if (!res) {
        toast.error("Razorpay SDK failed to load");
        return;
      }

      // Taken before the order is placed, which empties the cart on the backend
      const gaItems = itemsFromCart(cart);
      let paymentInfoTracked = false;
      // Razorpay's modal only tells us a method was submitted when the payment succeeds or fails
      const trackPaymentInfo = () => {
        if (paymentInfoTracked) return;
        paymentInfoTracked = true;
        trackEcommerce("add_payment_info", gaItems);
      };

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
        toast.error(result.message || "Failed to place order")
        return;
      }

      const orderData: CheckoutOrder = result.data || result;

      const options = buildRazorpayOptions(orderData, {
        onDismiss: () => toast.info("Payment cancelled. You have not been charged."),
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
            const verifyData = await verifyRes.json();
            
            if (verifyRes.ok) {
              toast.success("Payment Successful!");
              // The thank-you page sends `purchase` for this order, once
              rememberPendingPurchase(orderData.publicOrderCode);
              useCartStore.setState({ 
                orderPlaced: true,
                lastOrder: orderData 
              }); 
              clearCart();
              router.push(`/thank-you?orderId=${orderData.publicOrderCode}`);
            } else {
              toast.error(verifyData.message || "Payment verification failed");
            }
          } catch (error) {
            toast.error("Error verifying payment");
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
    catch(error){
      console.error("Checkout error:", error);
      toast.error("Something went wrong!");
    }
  }
  return (
    <>
      <div className="page-container py-4 md:py-6">
        <form onSubmit={handleSubmit(OnSubmit)}>
          <div className="flex flex-col lg:flex-row gap-6 md:gap-8 items-start">
            {/* LEFT SIDE: Form (8 columns on large screens) */}
            <div className="w-full lg:w-[65%] space-y-4 md:space-y-6">
              <div className="bg-white p-4 md:p-5 rounded-lg md:rounded-2xl shadow-sm border border-gray-50">
                <AddressSelector onSelect={handleAddressSelect} />
              </div>

              {/* Shipping Options Section */}
              <div className="bg-white p-4 md:p-5 rounded-lg md:rounded-2xl shadow-sm border border-gray-50">
                <ShippingOptions
                  selectedMethodId={selectedMethod.id}
                  onSelect={setSelectedMethod}
                />
              </div>


            </div>

            {/* RIGHT SIDE: Summary (4 columns - Sticky) */}
            <div className="w-full lg:w-[35%] lg:sticky lg:top-6">
              <div className="bg-white p-4 md:p-5 rounded-lg md:rounded-2xl border border-gray-100 shadow-sm">
                <CheckoutOrderSummary
                  shippingCost={selectedMethod.price}
                  isSubmitting={isSubmitting}
                />
              </div>
            </div>
          </div>
        </form>
      </div>
    </>
  );
}
