"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ChevronRight, Package } from "lucide-react";
import Image from "@/components/ui/AppImage";
import { ORDER_FILTERS, filterOrders, itemsLabel, orderBadge, type OrderFilter } from "@/lib/order-tracking";

const BADGE = {
    success: "bg-green-50 text-green-700 border-green-200",
    progress: "bg-amber-50 text-amber-700 border-amber-200",
    warning: "bg-orange-50 text-orange-700 border-orange-200",
    danger: "bg-red-50 text-red-700 border-red-200",
    muted: "bg-gray-100 text-gray-600 border-gray-200",
} as const;

const money = (n: number) => `₹${new Intl.NumberFormat("en-IN").format(n)}`;
const dateOf = (iso?: string) =>
    iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";

export default function OrdersPage() {
    const [orders, setOrders] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [failed, setFailed] = useState(false);
    const [filter, setFilter] = useState<OrderFilter>("all");

    useEffect(() => {
        (async () => {
            try {
                const response = await fetch("/api/orders");
                const data = await response.json();
                const list = Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : Array.isArray(data?.orders) ? data.orders : null;
                if (list) setOrders(list);
                else setFailed(true);
            } catch (error) {
                console.error("Orders fetch failed:", error);
                setFailed(true);
            } finally {
                setIsLoading(false);
            }
        })();
    }, []);

    const shown = useMemo(() => filterOrders(orders, filter), [orders, filter]);

    return (
        <div>
            <div className="mb-5">
                <h2 className="font-heading text-2xl text-gray-900">My orders</h2>
                <p className="mt-1 text-sm text-gray-500">Track, review and reorder your coffee.</p>
            </div>

            {/* Filters */}
            <div role="tablist" aria-label="Filter orders" className="mb-5 flex gap-2 overflow-x-auto pb-1">
                {ORDER_FILTERS.map((f) => {
                    const count = filterOrders(orders, f.id).length;
                    const active = filter === f.id;
                    return (
                        <button
                            key={f.id}
                            role="tab"
                            aria-selected={active}
                            onClick={() => setFilter(f.id)}
                            className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                                active ? "border-caffia bg-caffia text-white" : "border-gray-200 bg-white text-gray-600 hover:border-caffia/40"
                            }`}
                        >
                            {f.label} <span className={active ? "text-white/70" : "text-gray-400"}>{count}</span>
                        </button>
                    );
                })}
            </div>

            {isLoading ? (
                <ul className="space-y-3" aria-busy="true">
                    {[0, 1, 2].map((i) => (
                        <li key={i} className="h-28 animate-pulse rounded-2xl border border-gray-100 bg-white" />
                    ))}
                </ul>
            ) : failed ? (
                <div className="rounded-2xl border border-gray-100 bg-white p-10 text-center">
                    <p className="mb-3 text-gray-700">We could not load your orders.</p>
                    <button onClick={() => location.reload()} className="font-semibold text-caffia hover:underline">Try again</button>
                </div>
            ) : shown.length === 0 ? (
                <div className="rounded-2xl border border-gray-100 bg-white px-6 py-14 text-center">
                    <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-gray-50 text-gray-300">
                        <Package size={28} />
                    </span>
                    <h3 className="text-lg font-bold text-gray-900">{orders.length === 0 ? "No orders yet" : "No orders in this view"}</h3>
                    <p className="mx-auto mt-1 mb-6 max-w-sm text-sm text-gray-500">
                        {orders.length === 0 ? "When you order, it will show up here with its delivery progress." : "Try another filter to see the rest."}
                    </p>
                    {orders.length === 0 && (
                        <Link href="/product" className="inline-block rounded-xl bg-caffia px-6 py-3 text-sm font-semibold text-white hover:bg-caffia-dark">
                            Shop coffee
                        </Link>
                    )}
                </div>
            ) : (
                <ul className="space-y-3">
                    {shown.map((order) => {
                        const badge = orderBadge(order);
                        const items: any[] = order.items || [];
                        const count = items.reduce((n, i) => n + (i.quantity || 1), 0);
                        const first = items[0];
                        return (
                            <li key={order.id || order.publicOrderCode}>
                                <Link
                                    href={`/profile/orders/${order.publicOrderCode}`}
                                    className="group block rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-all hover:border-caffia/30 hover:shadow-md md:p-5"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-bold text-gray-900 md:text-base">{order.publicOrderCode}</p>
                                            <p className="text-xs text-gray-500">Placed {dateOf(order.createdAt)}</p>
                                        </div>
                                        <span className={`flex-shrink-0 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wide ${BADGE[badge.tone]}`}>
                                            {badge.label}
                                        </span>
                                    </div>

                                    <div className="mt-4 flex items-center gap-3">
                                        <div className="flex -space-x-3">
                                            {items.slice(0, 3).map((item, i) => (
                                                <span key={item.id ?? i} className="h-12 w-12 overflow-hidden rounded-xl border-2 border-white bg-gray-50 md:h-14 md:w-14">
                                                    <Image
                                                        src={item.productImageUrl || "/assets/images/products/product-1.webp"}
                                                        alt={item.productName || "Product"}
                                                        width={56}
                                                        height={56}
                                                        className="h-full w-full object-cover"
                                                    />
                                                </span>
                                            ))}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-medium text-gray-800">
                                                {first?.productName}
                                                {items.length > 1 ? ` +${items.length - 1} more` : ""}
                                            </p>
                                            <p className="text-xs text-gray-500">{itemsLabel(count)}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs text-gray-400">Total</p>
                                            <p className="text-base font-bold text-gray-900 md:text-lg">{money(Number(order.total) || 0)}</p>
                                        </div>
                                        <ChevronRight size={18} className="hidden flex-shrink-0 text-gray-300 transition-colors group-hover:text-caffia sm:block" />
                                    </div>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
