"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Check, Loader2, MapPin, Package, ReceiptText } from "lucide-react";
import Image from "@/components/ui/AppImage";
import { orderAmounts } from "@/lib/shipping";
import { trackOrder } from "@/lib/order-tracking";

const TONES = {
  success: "bg-green-50 text-green-700 border-green-200",
  progress: "bg-amber-50 text-amber-700 border-amber-200",
  warning: "bg-orange-50 text-orange-700 border-orange-200",
  danger: "bg-red-50 text-red-700 border-red-200",
} as const;

const money = (n: number) => `₹${new Intl.NumberFormat("en-IN").format(n)}`;
const formatDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";

export default function OrderDetailPage() {
  const params = useParams();
  const code = Array.isArray(params.id) ? params.id[0] : params.id;
  const [order, setOrder] = useState<any>(null);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    if (!code) return;
    fetch(`/api/orders/thankyou?orderId=${encodeURIComponent(code)}`)
      .then(async (res) => {
        if (res.ok) return setOrder(await res.json());
        setProblem(res.status === 401 || res.status === 403 ? "We could not open this order. Please login with the account that placed it." : "We could not find this order.");
      })
      .catch(() => setProblem("Could not load the order. Please check your connection and try again."));
  }, [code]);

  if (problem) {
    return (
      <div className="rounded-3xl border border-gray-100 bg-white p-10 text-center">
        <p className="mb-4 text-gray-700">{problem}</p>
        <Link href="/profile/orders" className="font-semibold text-caffia hover:underline">Back to My Orders</Link>
      </div>
    );
  }
  if (!order) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-gray-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading your order...
      </div>
    );
  }

  const tracking = trackOrder(order);
  const { subtotal, shipping } = orderAmounts(order);
  const paid = order.paymentStatus === "COMPLETED";
  const items: any[] = order.items || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
        <div>
          <Link href="/profile/orders" className="flex items-center gap-2 text-sm font-semibold text-caffia hover:underline">
            <ArrowLeft size={16} /> Back to orders
          </Link>
          <h1 className="mt-2 font-heading text-2xl text-gray-900 md:text-3xl">Order {order.publicOrderCode}</h1>
          <p className="text-sm text-gray-500">Placed on {formatDate(order.createdAt)}</p>
        </div>
        <span className={`inline-flex w-fit items-center rounded-full border px-4 py-1.5 text-xs font-bold uppercase tracking-wider ${TONES[tracking.tone]}`}>
          {tracking.headline}
        </span>
      </div>

      {/* Tracking */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
        <h2 className="text-base font-bold text-gray-900">{tracking.headline}</h2>
        <p className="mt-0.5 text-sm text-gray-500">{tracking.note}</p>

        {tracking.steps.length > 0 && (
          <ol className="mt-6 grid grid-cols-5 gap-1">
            {tracking.steps.map((step, i) => (
              <li key={step.label} className="relative flex flex-col items-center text-center">
                {i > 0 && (
                  <span
                    aria-hidden
                    className={`absolute right-1/2 top-3 -z-0 h-0.5 w-full ${step.state === "todo" ? "bg-gray-200" : "bg-green-500"}`}
                  />
                )}
                <span
                  className={`relative z-10 grid h-6 w-6 place-items-center rounded-full text-xs font-bold ${
                    step.state === "done"
                      ? "bg-green-600 text-white"
                      : step.state === "current"
                        ? "bg-caffia text-white ring-4 ring-caffia/15"
                        : "bg-gray-200 text-gray-500"
                  }`}
                >
                  {step.state === "done" ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : i + 1}
                </span>
                <span className={`mt-2 text-[11px] leading-tight md:text-xs ${step.state === "todo" ? "text-gray-400" : "font-semibold text-gray-800"}`}>
                  {step.label}
                </span>
              </li>
            ))}
          </ol>
        )}

        {tracking.tone === "warning" && (
          <Link href="/checkout" className="mt-4 inline-flex rounded-xl bg-caffia px-5 py-2.5 text-sm font-semibold text-white hover:bg-caffia-dark">
            Complete payment
          </Link>
        )}
        {tracking.tone !== "danger" && tracking.tone !== "warning" && tracking.tone !== "success" && (
          <p className="mt-5 border-t border-gray-100 pt-4 text-xs text-gray-500">
            Delivery usually takes 3–7 business days. Questions? Contact us with your order ID.
          </p>
        )}
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
        {/* Items and address */}
        <div className="space-y-6">
          <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            <h2 className="border-b border-gray-100 px-5 py-4 text-base font-bold text-gray-900 md:px-6">
              Items ({items.reduce((n, i) => n + i.quantity, 0)})
            </h2>
            <ul className="divide-y divide-gray-100">
              {items.map((item) => (
                <li key={item.id} className="flex items-center gap-4 px-5 py-4 md:px-6">
                  <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-gray-50 md:h-20 md:w-20">
                    <Image
                      src={item.productImageUrl || "/assets/images/products/product-1.webp"}
                      alt={item.productName}
                      width={80}
                      height={80}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-semibold text-gray-900 md:text-base">{item.productName}</p>
                    <p className="text-xs text-gray-500">
                      {item.variantWeightGrams}g · {money(Number(item.unitPrice))} × {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-gray-900 md:text-base">{money(Number(item.unitPrice) * item.quantity)}</p>
                </li>
              ))}
            </ul>
          </section>

          <div className="grid gap-6 sm:grid-cols-2">
            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-gray-900">
                <MapPin size={16} className="text-caffia" /> Delivery address
              </h2>
              <div className="space-y-0.5 text-sm text-gray-600">
                <p className="font-semibold text-gray-900">{order.shippingName}</p>
                <p>{[order.shippingLine1, order.shippingLine2].filter(Boolean).join(", ")}</p>
                <p>{order.shippingCity}, {order.shippingState} - {order.shippingPincode}</p>
                {order.shippingPhone && <p className="pt-1 text-gray-500">Phone: {order.shippingPhone}</p>}
              </div>
            </section>
            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-gray-900">
                <Package size={16} className="text-caffia" /> Payment and delivery
              </h2>
              <dl className="space-y-2 text-sm">
                <div>
                  <dt className="text-xs font-semibold uppercase text-gray-400">Payment</dt>
                  <dd className="font-semibold text-gray-900">{paid ? "Paid online" : order.paymentStatus === "FAILED" ? "Payment failed" : "Not paid yet"}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase text-gray-400">Delivery</dt>
                  <dd className="font-semibold text-gray-900">Standard Delivery, 3–7 business days</dd>
                </div>
              </dl>
            </section>
          </div>
        </div>

        {/* Summary */}
        <aside className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6 lg:sticky lg:top-6">
          <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-gray-900">
            <ReceiptText size={18} className="text-caffia" /> Order summary
          </h2>
          <dl className="space-y-2.5 text-sm">
            <div className="flex justify-between text-gray-600"><dt>Subtotal</dt><dd className="font-medium text-gray-900">{money(subtotal)}</dd></div>
            <div className="flex justify-between text-gray-600"><dt>Shipping</dt><dd className="font-medium text-gray-900">{money(shipping)}</dd></div>
            <div className="mt-3 flex items-baseline justify-between border-t border-gray-100 pt-3">
              <dt className="font-bold text-gray-900">Total</dt>
              <dd className="text-2xl font-bold text-caffia">{money(Number(order.total))}</dd>
            </div>
          </dl>
          <p className="mt-1 text-right text-[11px] text-gray-400">Inclusive of taxes</p>
        </aside>
      </div>
    </div>
  );
}
