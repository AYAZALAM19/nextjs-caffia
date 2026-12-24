"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cartStore";

// Keeps the cart in step with the login: a visitor sees the cart saved in this browser; once logged
// in, that cart is merged into the account cart and the account cart is shown.
export default function CartSync() {
  const { status } = useSession();
  const setAuthenticated = useCartStore((s) => s.setAuthenticated);
  const mergeGuestCart = useCartStore((s) => s.mergeGuestCart);
  const fetchCart = useCartStore((s) => s.fetchCart);

  useEffect(() => {
    if (status === "loading") return;
    if (status === "unauthenticated") {
      setAuthenticated(false);
      return;
    }
    setAuthenticated(true);
    mergeGuestCart().then(() => fetchCart());
  }, [status, setAuthenticated, mergeGuestCart, fetchCart]);

  return null;
}
