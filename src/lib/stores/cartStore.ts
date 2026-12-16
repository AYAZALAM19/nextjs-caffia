import { create } from "zustand";
import { signOut } from "next-auth/react";
import { toast } from "@/components/ui/sonner";
import { useLoginUi } from "@/lib/stores/loginUiStore";
import { persist } from "zustand/middleware";
import { itemsFromCart, trackEcommerce } from "@/lib/analytics/ga4";

export interface cartItem {
  id: number;
  userId: number;
  updatedAt: string;

  items:{
    id: number;
    cartId: number;
    variantId: number;
    quantity: number;
    unitPrice: string;
    variant: {
      id: number;
      productId: number;
      weightGrams: number;
      price: string;
      stock: number;
      sku: string;
      isActive: boolean;
      createdAt: string;
      updatedAt: string;
      product: {
        id: number;
        name: string;
        slug: string;
        description: string;
        category: string;
        imageUrl: string;
        images: string[];
        isActive: boolean;
        createdAt: string;
        updatedAt: string;
        price: string;
      }

    }
    itemTotal: string;
  }[]
  totalItems: number;
  cartTotal: string;
}
export interface AddItemToCart {
  variantId: number;
  quantity: number;
}

export interface updateItemIncart {
  quantity: number;
}
export interface CartStore{
  cartData: cartItem | null;
  orderPlaced: boolean;
  lastOrder: any | null;

  //Action function
  fetchCart: () => Promise<void>;
  addItemToCart: (data: AddItemToCart) => Promise<void>;
  updateItemQuantity: (variantId: number, quantity: number) => Promise<void>;
  removItemFromCart: (variantId: number) => Promise<void>;
  clearCart: () => Promise<void>;
  placeOrder: (orderData: any) => Promise<void>;
  resetOrderPlaced: () => void;
  toastMessage: string | null;
  toastImage: string | null;
  showToast: (message: string | null, image?: string| null) => void
}

// Reads price and name from the refreshed cart, since the add response does not carry them
function trackAddToCart(cart: cartItem | null, variantId: number, quantity: number) {
  const line = cart?.items?.find((item) => item.variantId === variantId);
  if (line) trackEcommerce("add_to_cart", itemsFromCart([{ ...line, quantity }]));
}

const SESSION_EXPIRED = "Your session expired. Please login again.";

// Backend answers 401 "Invalid Token" once the login is older than its token. Tell the customer,
// drop the stale session and open the login drawer. Returns true when the response was fine.
async function checkCartResponse(response: Response, fallback: string): Promise<boolean> {
  if (response.ok) return true;
  if (response.status === 401) {
    toast.error(SESSION_EXPIRED);
    await signOut({ redirect: false });
    useLoginUi.getState().show(SESSION_EXPIRED);
    return false;
  }
  const body = await response.json().catch(() => null);
  toast.error(body?.message || body?.error || fallback);
  return false;
}

export const useCartStore = create<CartStore>((set, get) => ({
  cartData: null,
  orderPlaced: false,
  lastOrder: null,
  toastMessage: null,
  toastImage: null,

  showToast:(message, image = null) => set({
    toastMessage: message,
    toastImage: image
  }),
  fetchCart: async() => {
    try{
      const response = await fetch(`/api/cart`);
      if (!response.ok) {
        // Never keep an error message as the cart; show an empty cart instead
        set({ cartData: null });
        return;
      }
      const data = await response.json();
      set({cartData: data})
    }
    catch(error){
      console.log(error);
    }
  },
  addItemToCart: async(data: AddItemToCart) => {
    try{
      const response = await fetch(`/api/cart`,{
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      })

      if (!(await checkCartResponse(response, "Could not add to cart. Please try again."))) return;
      toast.success("Added to cart");
      await get().fetchCart();
      trackAddToCart(get().cartData, data.variantId, data.quantity);
    }
    catch(error){
      console.log(error);
    }
  },

  removItemFromCart: async(variantId: number) => {
    try{
      const response = await fetch(`/api/cart/items/${variantId}`,{
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!(await checkCartResponse(response, "Could not remove the item. Please try again."))) return;
      await get().fetchCart();
    }
    catch(error){
        console.log(error)
    }
  },
  updateItemQuantity: async(variantId: number,quantity: number) =>{
    try{
      const before = get().cartData?.items?.find((item) => item.variantId === variantId)?.quantity;
      const response = await fetch(`/api/cart/items/${variantId}`,{
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({quantity}),
      });
      if (!(await checkCartResponse(response, "Could not update the cart. Please try again."))) return;
      await get().fetchCart()
      // The + button is also an add to cart
      if (before !== undefined && quantity > before) trackAddToCart(get().cartData, variantId, quantity - before);
    }
    catch(error){
      console.log(error);
    }
  },
  clearCart: async () => {
    set({ cartData: null });
  },
  placeOrder: async (orderData: any) => {
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderData),
      });

      if (response.ok) {
        const result = await response.json();
        set({
          orderPlaced: true,
          lastOrder: result.data || result, // Expecting backend to return created order
          cartData: null,
        });
      }
    } catch (error) {
      console.error("Place order error:", error);
    }
  },
  resetOrderPlaced: () => set({ orderPlaced: false, lastOrder: null }),
}))