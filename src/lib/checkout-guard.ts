// Codes shared with the backend (see the API contract): ADDRESS_REQUIRED, CART_EMPTY ...
export type CheckoutBlock = "ADDRESS_REQUIRED" | "CART_EMPTY";

export function checkoutBlocker({ addressId, itemCount }: { addressId: number | null; itemCount: number }): CheckoutBlock | null {
  if (itemCount <= 0) return "CART_EMPTY";
  if (!addressId) return "ADDRESS_REQUIRED";
  return null;
}

// One checkout at a time: pressing the button again while an order is being created, or while the
// payment window is open, does nothing. Release it when the attempt is over.
export function createSubmitGuard() {
  let busy = false;
  return {
    acquire() {
      if (busy) return false;
      busy = true;
      return true;
    },
    release() {
      busy = false;
    },
  };
}
