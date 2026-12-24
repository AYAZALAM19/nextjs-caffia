import { create } from "zustand";
import { signOut } from "next-auth/react";
import { toast } from "@/components/ui/sonner";
import { useLoginUi } from "@/lib/stores/loginUiStore";
import { persist } from "zustand/middleware";
import { itemsFromCart, trackEcommerce } from "@/lib/analytics/ga4";
import {
  addGuestLine,
  clearGuestCart,
  guestToCartData,
  readGuestCart,
  removeGuestLine,
  setGuestQuantity,
  toMergePayload,
  type GuestSnapshot,
} from "@/lib/guest-cart";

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
  // Product details kept for a visitor who is not logged in, so the cart can show them
  snapshot?: GuestSnapshot;
}

export interface updateItemIncart {
  quantity: number;
}
export interface CartStore{
  cartData: cartItem | null;
  orderPlaced: boolean;
  lastOrder: any | null;
  // null = not known yet, false = visitor (cart lives in this browser), true = logged in
  authenticated: boolean | null;
  setAuthenticated: (value: boolean) => void;
  mergeGuestCart: () => Promise<void>;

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

let merging: Promise<void> | null = null;

export const useCartStore = create<CartStore>((set, get) => ({
  cartData: null,
  orderPlaced: false,
  lastOrder: null,
  authenticated: null,

  setAuthenticated: (value) => {
    set({ authenticated: value });
    // A visitor sees the cart saved in this browser
    if (!value) set({ cartData: guestToCartData(readGuestCart()) });
  },

  // After login: move the browser cart into the account cart. The browser copy is deleted only after
  // the server accepted it, and only once at a time.
  mergeGuestCart: async () => {
    if (merging) return merging;
    const lines = readGuestCart();
    if (!lines.length) return;
    merging = (async () => {
      try {
        const res = await fetch("/api/cart/merge", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(toMergePayload(lines)),
        });
        if (res.ok) {
          clearGuestCart();
        } else if (res.status === 404 || res.status === 405) {
          // The backend has no merge endpoint yet: add line by line, dropping each line once it is in
          for (const line of lines) {
            const add = await fetch("/api/cart", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ variantId: line.variantId, quantity: line.quantity }),
            });
            if (add.ok) removeGuestLine(line.variantId);
          }
        } else if (res.status === 401) {
          return;
        }
        if (readGuestCart().length) toast.info("Some items in your cart could not be added. Please check your cart.");
      } catch (error) {
        console.log(error);
      } finally {
        merging = null;
      }
      await get().fetchCart();
    })();
    return merging;
  },
  toastMessage: null,
  toastImage: null,

  showToast:(message, image = null) => set({
    toastMessage: message,
    toastImage: image
  }),
  fetchCart: async() => {
    // While the browser cart is being moved into the account, the server cart is still incomplete
    if (merging) await merging;
    // A visitor's cart is the one saved in this browser, never a server call
    if (get().authenticated === false) {
      set({ cartData: guestToCartData(readGuestCart()) });
      return;
    }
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
    if (get().authenticated === false && data.snapshot) {
      addGuestLine({ variantId: data.variantId, quantity: data.quantity, ...data.snapshot });
      set({ cartData: guestToCartData(readGuestCart()) });
      toast.success("Added to cart");
      trackAddToCart(get().cartData, data.variantId, data.quantity);
      return;
    }
    try{
      const response = await fetch(`/api/cart`,{
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ variantId: data.variantId, quantity: data.quantity }),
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
    if (get().authenticated === false) {
      removeGuestLine(variantId);
      set({ cartData: guestToCartData(readGuestCart()) });
      return;
    }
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
    if (get().authenticated === false) {
      setGuestQuantity(variantId, quantity);
      set({ cartData: guestToCartData(readGuestCart()) });
      return;
    }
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