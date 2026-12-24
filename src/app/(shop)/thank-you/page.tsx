"use client";
import React, { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { Check, CheckCircle, MapPin, MoveRight, Truck } from "lucide-react";
import CheckoutOrderSummary from "../checkout/components/CheckoutOrderSummary";
import { useCartStore } from "@/lib/stores/cartStore";
import { useRouter, useSearchParams } from "next/navigation";
import { orderAmounts } from "@/lib/shipping";
import { trackPurchase } from "@/lib/analytics/ga4";

const ThankYouContent = () => {
  const { clearCart, resetOrderPlaced } = useCartStore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');

  const [orderInfo, setOrderInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [errorHeader, setErrorHeader] = useState<string | null>(null);

  useEffect(() => {
    if (!orderId) {
      router.push("/");
      return;
    }

    const fetchOrder = async () => {
      try {
        const response = await fetch(`/api/orders/thankyou?orderId=${orderId}`);
        if (response.ok) {
          const data = await response.json();
          trackPurchase(data);
          // Map backend data to UI expectations
          const mappedOrder = {
            id: data.publicOrderCode,
            customer: {
              name: data.shippingName || "Customer",
              address: [data.shippingLine1, data.shippingLine2].filter(Boolean).join(", "),
              city: data.shippingCity,
              state: data.shippingState,
              pincode: data.shippingPincode,
            },
            shipping: {
              name: data.shippingType || "Standard Delivery",
              price: orderAmounts(data).shipping,
            },
            subtotal: orderAmounts(data).subtotal,
            items: data.items?.map((item: any) => ({
              id: item.id,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              variant: {
                weightGrams: item.variantWeightGrams,
                product: {
                  name: item.productName,
                  imageUrl: item.productImageUrl || '/assets/images/products/product-1.webp',
                  category: "Product"
                }
              }
            })) || []
          };
          setOrderInfo(mappedOrder);
          clearCart(); // Clear cart after successful fetch of "thankyou" page
        } else {
          setErrorHeader(`Order fetch failed. Status: ${response.status}`);
        }
      } catch (err: any) {
        console.error("Failed to fetch order details", err);
        setErrorHeader("Network error. Could not connect to API.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId, router, clearCart]);

  if (errorHeader) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4 text-center px-4">
          <div className="text-red-500 mb-2 font-bold text-5xl">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-800">Oops! Something went wrong.</h2>
          <p className="text-gray-500 font-medium">{errorHeader}</p>
          <Link href="/" className="mt-6 px-6 py-2 bg-caffia text-white font-semibold rounded-md hover:bg-gray-800 transition-colors">
            Return to Home
          </Link>
        </div>
      </div>
    );
  }

  if (loading || !orderInfo) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-caffia"></div>
          <p className="text-gray-500 font-medium tracking-tight">Fetching order details...</p>
        </div>
      </div>
    );
  }

  const customer = orderInfo.customer || {};
  const steps = [
    { title: "Order confirmed", text: "Payment received. We are emailing your receipt to the address on your account.", done: true },
    { title: "Roasted and packed", text: "We pack your order fresh, usually within a day.", done: false },
    { title: "Delivered", text: "Expect it in 3–7 business days. You can follow it under My Orders.", done: false },
  ];

  return (
    <div className="page-container py-8 md:py-12">
      <div className="mx-auto max-w-5xl">
        {/* Confirmation */}
        <div className="mb-8 text-center md:mb-10">
          <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-green-100 text-green-600 md:h-16 md:w-16">
            <CheckCircle className="h-8 w-8 md:h-9 md:w-9" strokeWidth={2.2} />
          </span>
          <h1 className="font-heading text-2xl text-caffia md:text-4xl">
            Thank you{customer.name ? `, ${String(customer.name).split(" ")[0]}` : ""}!
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-gray-600 md:text-base">
            Your order is confirmed and your payment was received.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm">
            <span className="text-gray-500">Order ID</span>
            <span className="font-semibold tracking-wide text-gray-900">{orderInfo.id || "N/A"}</span>
          </div>
        </div>

        <div className="grid items-start gap-5 md:gap-6 lg:grid-cols-[1.15fr_1fr]">
          {/* LEFT */}
          <div className="space-y-5 md:space-y-6">
            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
              <h2 className="mb-4 text-base font-bold text-gray-900">What happens next</h2>
              <ol className="space-y-4">
                {steps.map((step, i) => (
                  <li key={step.title} className="flex gap-3">
                    <span
                      className={`mt-0.5 grid h-6 w-6 flex-shrink-0 place-items-center rounded-full text-xs font-bold ${
                        step.done ? "bg-green-600 text-white" : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {step.done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : i + 1}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{step.title}</p>
                      <p className="text-sm text-gray-500">{step.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="flex gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 flex-shrink-0 text-caffia" />
                  <div className="text-sm">
                    <p className="mb-1 font-bold text-gray-900">Delivering to</p>
                    <p className="font-medium text-gray-800">{customer.name}</p>
                    <p className="leading-relaxed text-gray-600">
                      {customer.address}
                      {customer.city ? `, ${customer.city}` : ""}
                      <br />
                      {customer.state} {customer.pincode}
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Truck className="mt-0.5 h-5 w-5 flex-shrink-0 text-caffia" />
                  <div className="text-sm">
                    <p className="mb-1 font-bold text-gray-900">Delivery</p>
                    <p className="font-medium text-gray-800">3–7 business days</p>
                    <p className="text-gray-600">{orderInfo.shipping?.name || "Standard Delivery"}</p>
                  </div>
                </div>
              </div>
            </section>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href={`/profile/orders/${orderInfo.id}`}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-caffia px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-caffia-dark md:text-base"
              >
                Track order <MoveRight className="h-4 w-4" />
              </Link>
              <Link
                href="/product"
                onClick={resetOrderPlaced}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-800 transition-colors hover:bg-gray-50 md:text-base"
              >
                Continue shopping
              </Link>
            </div>
          </div>

          {/* RIGHT */}
          <CheckoutOrderSummary
            hideButton
            items={orderInfo.items || []}
            subtotal={orderInfo.subtotal || 0}
            shippingCost={orderInfo.shipping?.price || 0}
          />
        </div>

        <p className="mt-8 text-center text-xs text-gray-500">
          Questions about your order? Write to us from the Contact page and quote your Order ID.
        </p>
      </div>
    </div>
  );
};

export default function ThankYouPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-caffia"></div>
      </div>
    }>
      <ThankYouContent />
    </Suspense>
  );
}
