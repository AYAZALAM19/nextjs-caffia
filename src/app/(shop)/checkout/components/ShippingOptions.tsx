'use client'
import React from 'react'
import { Truck } from 'lucide-react'
import { SHIPPING_FEE } from '@/lib/shipping'

export type ShippingMethod = {
    id: string,
    name: string,
    price: number,
    description: string,
    icon: React.ElementType,
}

export const SHIPPING_METHODS: ShippingMethod[] =[
  {
    id: 'standard',
    name: 'Standard Delivery',
    price: SHIPPING_FEE,
    description: 'Estimated 3–7 business days',
    icon: Truck,
  },
]


interface ShippingOptionsProps {
  // The charge from the backend setting; the method's own price is the fallback
  fee?: number
  selectedMethodId: string
  onSelect: (method: ShippingMethod) => void
}


export default function ShippingOptions({
    fee,
    selectedMethodId,
    onSelect,
    }: ShippingOptionsProps) {

        const formatPrice = (price: number) => {
            return new Intl.NumberFormat('en-IN', {
              style: 'currency',
              currency: 'INR',
              maximumFractionDigits: 0,
            }).format(price)
        }
  return (
    <div className='space-y-3'>
        <h3 className="text-base font-bold text-gray-900">Shipping method</h3>
      <div className="grid gap-3">
        {SHIPPING_METHODS.map((method) =>{
            const Icon = method.icon
            const isSelected = method.id === selectedMethodId
            return(
                <div key={method.id}
                    onClick={() => onSelect(method)}
                    className={`relative flex cursor-pointer flex-col rounded-2xl border p-4 transition-all hover:border-gray-300 ${
                    isSelected ?
                     'border-red-800/75 bg-gray-50 ring-1 ring-red-800/75'
                    : 'border-gray-200 bg-white'
                }`}
                    >
                                      <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full ${
                      isSelected ? 'bg-red-200 text-caffia' : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    <Icon size={16} />
                  </div>
                  <span className="font-semibold text-sm text-gray-900">
                    {method.name}
                  </span>
                </div>
                <span className="font-bold text-sm text-gray-900">
                  {(fee ?? method.price) > 0 ? formatPrice(fee ?? method.price) : 'FREE'}
                </span>
              </div>
              <p className="text-xs text-gray-500 ml-10">{method.description}</p>
              
              {/* Radio Circle Indicator */}
              <div
                className={`absolute bottom-3 right-3 h-4 w-4 rounded-full border ${
                  isSelected ? 'border-4 border-caffia' : 'border-gray-300'
                }`}
              />
            </div>
            )
        })}
      </div>


    </div>
  )
}
