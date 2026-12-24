'use client'
import React, { useEffect, useState, useCallback } from 'react'
import { Address, AddressResponse } from '@/lib/types/address'
import { toast } from 'sonner'
import { Loader2, Home, MapPin, Plus, Edit2 } from 'lucide-react'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import AddressForm from './AddressForm'

interface AddressSelectorProps {
    onSelect: (addressId: number) => void;
    // Shown under the heading, for example when the customer tried to pay without an address
    error?: string | null;
    // Changes every time the form should open and the section should scroll into view
    openSignal?: number;
}

export default function AddressSelector({ onSelect, error, openSignal }: AddressSelectorProps) {
    const sectionRef = React.useRef<HTMLDivElement>(null);
    const [newlyAddedId, setNewlyAddedId] = useState<number | null>(null);
    const [addresses, setAddresses] = useState<Address[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingAddress, setEditingAddress] = useState<Address | undefined>(undefined)

    const fetchAddresses = useCallback(async () => {
        try {
            const res = await fetch('/api/addresses');
            const result = await res.json();
            
            // Result array hai toh direct use karein, warna result.data check karein
            const addressesData = Array.isArray(result) ? result : result?.data;

            if (res.ok && Array.isArray(addressesData)) {
                setAddresses(addressesData);
                if (addressesData.length > 0) {
                    setSelectedId((prev) => {
                        if (prev !== null && addressesData.some((a: any) => a.id === prev)) {
                            return prev;
                        }
                        const defaultAddr = addressesData.find((a: any) => a.isDefault) || addressesData[0];
                        setTimeout(() => onSelect(defaultAddr.id), 0);
                        return defaultAddr.id;
                    });
                }
            }
        } catch (error) {
            console.error("Fetch addresses error:", error);
        } finally {
            setLoading(false);
        }
    }, [onSelect]);

    useEffect(() => {
        fetchAddresses();
    }, [fetchAddresses]);

    useEffect(() => {
        if (!openSignal) return;
        sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (addresses.length === 0) {
            setEditingAddress(undefined);
            setIsDialogOpen(true);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [openSignal]);

    const handleAddClick = () => {
        setEditingAddress(undefined);
        setIsDialogOpen(true);
    };

    const handleEditClick = (e: React.MouseEvent, addr: Address) => {
        e.stopPropagation();
        setEditingAddress(addr);
        setIsDialogOpen(true);
    };

    const handleFormSuccess = async (saved?: any) => {
        setIsDialogOpen(false);
        // A newly added address becomes the selected one, so "Continue to Payment" works right away
        if (!editingAddress && saved?.id) {
            setSelectedId(saved.id);
            onSelect(saved.id);
        }
        await fetchAddresses();
    };

    if (loading) {
        return (
            <div className="mt-4 flex items-center justify-center p-3 border border-gray-100 rounded-xl bg-gray-50/50">
                <Loader2 className="w-3 h-3 animate-spin text-[#8B1A20] mr-2" />
                <span className="text-[10px] text-gray-500 font-medium">Loading addresses...</span>
            </div>
        );
    }

    return (
        <div ref={sectionRef} className="mt-4 space-y-4">
            <div className="flex items-center justify-between px-1">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                    <MapPin className="w-4 h-4" />
                    Delivery Address
                </h4>
                <button 
                    type="button" 
                    onClick={handleAddClick}
                    className="text-xs font-bold text-[#8B1A20] hover:underline flex items-center gap-1"
                >
                    <Plus className="w-3 h-3" /> ADD NEW
                </button>
            </div>

            {error && (
                <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
                    {error}
                </p>
            )}

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle className="text-sm font-bold uppercase tracking-widest text-gray-800">
                            {editingAddress ? 'Update Address' : 'Add New Address'}
                        </DialogTitle>
                    </DialogHeader>
                    <AddressForm 
                        initialData={editingAddress} 
                        onSuccess={handleFormSuccess}
                        onCancel={() => setIsDialogOpen(false)}
                    />
                </DialogContent>
            </Dialog>

            {addresses.length === 0 ? (
                <div 
                    onClick={handleAddClick}
                    className="p-4 border-2 border-dashed border-gray-100 rounded-xl text-center bg-gray-50/20 hover:bg-gray-50 transition-colors cursor-pointer group"
                >
                    <p className="text-sm text-gray-400 mb-1">No addresses found</p>
                    <span className="text-xs text-[#8B1A20] font-bold uppercase">Add your first address</span>
                </div>
            ) : (
                <div className="grid gap-3">
                    {addresses.map((addr) => (
                        <div
                            key={addr.id}
                            onClick={() => {
                                setSelectedId(addr.id);
                                onSelect(addr.id);
                            }}
                            data-clarity-mask="True"
                            className={`flex items-start text-left p-4 rounded-xl border-2 transition-all duration-200 cursor-pointer ${
                                selectedId === addr.id
                                    ? "border-[#8B1A20] bg-red-50/30 shadow-sm"
                                    : "border-gray-50 bg-white hover:border-gray-100 shadow-sm"
                            }`}
                        >
                            <div className={`mt-0.5 p-2 rounded-md mr-3 ${selectedId === addr.id ? "bg-[#8B1A20] text-white" : "bg-gray-50 text-gray-400"}`}>
                                <Home className="w-4 h-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2 mb-1">
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm font-bold text-gray-700 uppercase truncate">
                                            {addr.type || "Default"}
                                        </span>
                                        {addr.isDefault && (
                                            <span className="text-[10px] font-bold bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-sm uppercase">Default</span>
                                        )}
                                    </div>
                                    <button
                                        onClick={(e) => handleEditClick(e, addr)}
                                        className="p-1 hover:bg-gray-100 rounded-md transition-colors"
                                    >
                                        <Edit2 className="w-4 h-4 text-gray-400 hover:text-[#8B1A20]" />
                                    </button>
                                </div>
                                <p className="text-sm font-medium text-gray-500 leading-tight truncate">
                                    {addr.line1}, {addr.city}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}