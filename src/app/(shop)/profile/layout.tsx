"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { User, Package, MapPin, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
    { name: "Profile", href: "/profile", icon: User },
    { name: "Orders", href: "/profile/orders", icon: Package },
    { name: "Addresses", href: "/profile/addresses", icon: MapPin },
];

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const { data: session } = useSession();
    const name = (session?.user?.name as string) || "";
    const email = (session?.user?.email as string) || "";
    const isActive = (href: string) => (href === "/profile" ? pathname === href : pathname.startsWith(href));

    return (
        <div className="bg-cream/40 min-h-[70vh]">
            <div className="page-container py-6 md:py-10">
                {/* Who is logged in */}
                <div className="mb-6 flex items-center gap-4 md:mb-8">
                    <span className="grid h-12 w-12 flex-shrink-0 place-items-center rounded-full bg-caffia text-lg font-bold text-white md:h-14 md:w-14 md:text-xl">
                        {(name || email || "C").charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">My account</p>
                        <h1 className="truncate font-heading text-xl text-gray-900 md:text-2xl">{name ? `Hi, ${name.split(" ")[0]}` : "Welcome"}</h1>
                        {email && <p className="truncate text-sm text-gray-500">{email}</p>}
                    </div>
                </div>

                <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
                    {/* Navigation: tabs on mobile, side list on desktop */}
                    <aside className="lg:sticky lg:top-24 lg:w-64 lg:flex-shrink-0">
                        <nav aria-label="Account" className="flex gap-1 overflow-x-auto rounded-2xl border border-gray-100 bg-white p-1.5 shadow-sm lg:flex-col lg:overflow-visible lg:p-2">
                            {links.map(({ name: label, href, icon: Icon }) => (
                                <Link
                                    key={href}
                                    href={href}
                                    aria-current={isActive(href) ? "page" : undefined}
                                    className={cn(
                                        "flex flex-1 items-center justify-center gap-2.5 whitespace-nowrap rounded-xl px-4 py-3 text-sm font-semibold transition-colors lg:flex-none lg:justify-start",
                                        isActive(href) ? "bg-caffia text-white" : "text-gray-600 hover:bg-gray-50 hover:text-caffia"
                                    )}
                                >
                                    <Icon size={18} />
                                    {label}
                                </Link>
                            ))}
                            <button
                                type="button"
                                onClick={() => signOut({ callbackUrl: "/" })}
                                className="hidden items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 lg:mt-2 lg:flex lg:border-t lg:border-gray-100 lg:rounded-t-none lg:pt-4"
                            >
                                <LogOut size={18} /> Sign out
                            </button>
                        </nav>
                    </aside>

                    <main className="min-w-0 flex-1">{children}</main>
                </div>

                <button
                    type="button"
                    onClick={() => signOut({ callbackUrl: "/" })}
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-red-100 bg-white py-3 text-sm font-semibold text-red-600 lg:hidden"
                >
                    <LogOut size={16} /> Sign out
                </button>
            </div>
        </div>
    );
}
