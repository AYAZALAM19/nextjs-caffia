"use client";

import React, { useCallback, useEffect, useState } from "react";
import { MapPin, Plus, Trash2, Edit2, CheckCircle2, Home, Briefcase, Globe } from "lucide-react";
import AddressForm from "@/components/AddressForm";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface Address {
    id: string;
    type: 'HOME' | 'WORK' | 'OTHER' | 'Home' | 'Work' | 'Other';
    line1?: string;
    line2?: string;
    street?: string;
    city: string;
    state: string;
    pincode: string;
    isDefault: boolean;
}

export default function AddressesPage() {
    const [addresses, setAddresses] = useState<Address[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingAddress, setEditingAddress] = useState<Address | undefined>();

    const fetchAddresses = useCallback(async () => {
        try{
            const res = await fetch('/api/addresses',{
                method:"GET",
                headers:{
                    "Content-Type":"application/json",
                }
            })
            const data = await res.json();
            
            if (Array.isArray(data)) {
                setAddresses(data);
            } else if (data && Array.isArray(data.data)) {
                setAddresses(data.data);
            } else if (data && Array.isArray(data.addresses)) {
                setAddresses(data.addresses);
            } else {
                console.error("Received non-array address data:", data);
                setAddresses([]);
            }
        } catch(error) {
            console.error("Addresses fetch failed:", error);
            setAddresses([]);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAddresses();
    }, [fetchAddresses])

    const deleteAddress = async (id: string) => {
        if (!confirm("Are you sure you want to delete this address?")) return;
        try {
            const res = await fetch(`/api/addresses/${id}`, { method: 'DELETE' });
            if (res.ok) {
                setAddresses(addresses.filter(a => a.id !== id));
            } else {
                console.error("Failed to delete address");
            }
        } catch (error) {
            console.error(error);
        }
    };

    const [toDelete, setToDelete] = useState<Address | null>(null);

    const makeDefault = async (address: Address) => {
        try {
            const res = await fetch(`/api/addresses/${address.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ isDefault: true }),
            });
            if (res.ok) await fetchAddresses();
        } catch (error) {
            console.error(error);
        }
    };

    const typeLabel = (type: string) => type.charAt(0).toUpperCase() + type.slice(1).toLowerCase();
    const getTypeIcon = (type: string) => {
        switch (type.toUpperCase()) {
            case "HOME": return <Home size={18} />;
            case "WORK": return <Briefcase size={18} />;
            default: return <Globe size={18} />;
        }
    };

    return (
        <section>
            <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                    <h2 className="font-heading text-2xl text-gray-900">Saved addresses</h2>
                    <p className="mt-1 text-sm text-gray-500">Your delivery locations, ready for faster checkout.</p>
                </div>
                <button
                    onClick={() => { setEditingAddress(undefined); setIsDialogOpen(true); }}
                    className="inline-flex flex-shrink-0 items-center gap-2 rounded-xl bg-caffia px-4 py-2.5 text-sm font-semibold text-white hover:bg-caffia-dark md:px-5"
                >
                    <Plus size={16} /> <span className="hidden sm:inline">Add address</span><span className="sm:hidden">Add</span>
                </button>
            </div>

            {isLoading ? (
                <div className="grid gap-4 md:grid-cols-2" aria-busy="true">
                    {[0, 1].map((i) => <div key={i} className="h-44 animate-pulse rounded-2xl border border-gray-100 bg-white" />)}
                </div>
            ) : addresses.length > 0 ? (
                <ul className="grid gap-4 md:grid-cols-2">
                    {addresses.map((address) => (
                        <li
                            key={address.id}
                            className={`flex flex-col rounded-2xl border bg-white p-5 shadow-sm ${address.isDefault ? "border-caffia/40 ring-1 ring-caffia/10" : "border-gray-100"}`}
                        >
                            <div className="mb-3 flex items-center justify-between gap-2">
                                <span className="flex items-center gap-2 text-sm font-bold text-gray-900">
                                    <span className={`grid h-8 w-8 place-items-center rounded-lg ${address.isDefault ? "bg-caffia text-white" : "bg-gray-100 text-gray-500"}`}>
                                        {getTypeIcon(address.type)}
                                    </span>
                                    {typeLabel(address.type)}
                                </span>
                                {address.isDefault && (
                                    <span className="rounded-full bg-green-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-green-700">Default</span>
                                )}
                            </div>

                            <address className="flex-1 text-sm not-italic leading-relaxed text-gray-600">
                                {address.line1 || address.street}{address.line2 ? `, ${address.line2}` : ""}
                                <br />
                                {address.city}, {address.state} {address.pincode}
                            </address>

                            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-3 text-sm font-semibold">
                                <button
                                    onClick={() => { setEditingAddress(address); setIsDialogOpen(true); }}
                                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-gray-700 hover:bg-gray-50"
                                >
                                    <Edit2 size={14} /> Edit
                                </button>
                                {!address.isDefault && (
                                    <button onClick={() => makeDefault(address)} className="rounded-lg px-3 py-2 text-caffia hover:bg-caffia/5">
                                        Set as default
                                    </button>
                                )}
                                {!address.isDefault && (
                                    <button
                                        onClick={() => setToDelete(address)}
                                        aria-label="Delete address"
                                        className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-red-600 hover:bg-red-50"
                                    >
                                        <Trash2 size={14} /> Delete
                                    </button>
                                )}
                            </div>
                        </li>
                    ))}
                </ul>
            ) : (
                <div className="rounded-2xl border border-gray-100 bg-white px-6 py-14 text-center">
                    <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-gray-50 text-gray-300"><MapPin size={28} /></span>
                    <h3 className="text-lg font-bold text-gray-900">No saved addresses</h3>
                    <p className="mx-auto mt-1 mb-6 max-w-sm text-sm text-gray-500">Add one now and checkout becomes a few taps.</p>
                    <button
                        onClick={() => { setEditingAddress(undefined); setIsDialogOpen(true); }}
                        className="rounded-xl bg-caffia px-6 py-3 text-sm font-semibold text-white hover:bg-caffia-dark"
                    >
                        Add your first address
                    </button>
                </div>
            )}

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="font-heading text-xl text-caffia">{editingAddress ? "Edit address" : "Add a new address"}</DialogTitle>
                    </DialogHeader>
                    <div className="pt-2">
                        <AddressForm
                            initialData={editingAddress as any}
                            onSuccess={() => { setIsDialogOpen(false); fetchAddresses(); }}
                            onCancel={() => setIsDialogOpen(false)}
                        />
                    </div>
                </DialogContent>
            </Dialog>

            <Dialog open={!!toDelete} onOpenChange={(open) => !open && setToDelete(null)}>
                <DialogContent className="sm:max-w-sm">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-bold text-gray-900">Delete this address?</DialogTitle>
                    </DialogHeader>
                    <p className="text-sm text-gray-600">
                        {toDelete?.line1 || toDelete?.street}, {toDelete?.city}. Past orders keep their delivery address.
                    </p>
                    <div className="flex justify-end gap-2 pt-2">
                        <button onClick={() => setToDelete(null)} className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50">Keep it</button>
                        <button
                            onClick={async () => { if (toDelete) await deleteAddress(toDelete.id); setToDelete(null); }}
                            className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
                        >
                            Delete
                        </button>
                    </div>
                </DialogContent>
            </Dialog>
        </section>
    );
}
