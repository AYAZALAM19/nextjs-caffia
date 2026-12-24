// Cart of a visitor who is not logged in, kept in this browser. Only variantId and quantity ever go
// to the server (price, stock and availability are decided there); the other fields are a snapshot
// so the cart page can show the product before login.
import type { cartItem } from "@/lib/stores/cartStore";

export type GuestSnapshot = {
  name: string;
  slug: string;
  category?: string | null;
  imageUrl?: string | null;
  weightGrams: number;
  price: string | number;
  sku?: string | null;
};
export type GuestLine = GuestSnapshot & { variantId: number; quantity: number };

const KEY = "caffia_guest_cart";
const MAX_QUANTITY = 99;
const valid = (l: any): l is GuestLine =>
  l && Number.isInteger(l.variantId) && l.variantId > 0 && Number.isInteger(l.quantity) && l.quantity > 0 && typeof l.name === "string";

export function readGuestCart(): GuestLine[] {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(list) ? list.filter(valid) : [];
  } catch {
    return [];
  }
}

function write(lines: GuestLine[]) {
  try {
    if (lines.length) localStorage.setItem(KEY, JSON.stringify(lines));
    else localStorage.removeItem(KEY);
  } catch {
    // Storage blocked: the cart simply does not persist
  }
}

export function addGuestLine(line: GuestLine) {
  const lines = readGuestCart();
  const found = lines.find((l) => l.variantId === line.variantId);
  if (found) found.quantity = Math.min(MAX_QUANTITY, found.quantity + line.quantity);
  else lines.push({ ...line, quantity: Math.min(MAX_QUANTITY, line.quantity) });
  write(lines);
}

export function setGuestQuantity(variantId: number, quantity: number) {
  const lines = readGuestCart()
    .map((l) => (l.variantId === variantId ? { ...l, quantity: Math.min(MAX_QUANTITY, quantity) } : l))
    .filter((l) => l.quantity > 0);
  write(lines);
}

export const removeGuestLine = (variantId: number) => write(readGuestCart().filter((l) => l.variantId !== variantId));
export const clearGuestCart = () => write([]);

export const toMergePayload = (lines: GuestLine[]) => ({
  items: lines.map(({ variantId, quantity }) => ({ variantId, quantity })),
});

// Same shape as the server cart, so the cart page, header count and summary need no special case
export function guestToCartData(lines: GuestLine[]): cartItem | null {
  if (!lines.length) return null;
  const now = new Date().toISOString();
  let totalItems = 0;
  let cartTotal = 0;
  const items = lines.map((l) => {
    const total = Number(l.price) * l.quantity;
    totalItems += l.quantity;
    cartTotal += total;
    return {
      id: l.variantId,
      cartId: 0,
      variantId: l.variantId,
      quantity: l.quantity,
      unitPrice: String(l.price),
      itemTotal: String(total),
      variant: {
        id: l.variantId,
        productId: 0,
        weightGrams: l.weightGrams,
        price: String(l.price),
        stock: MAX_QUANTITY,
        sku: l.sku ?? "",
        isActive: true,
        createdAt: now,
        updatedAt: now,
        product: {
          id: 0,
          name: l.name,
          slug: l.slug,
          description: "",
          category: l.category ?? "",
          imageUrl: l.imageUrl ?? "",
          images: [],
          isActive: true,
          createdAt: now,
          updatedAt: now,
          price: String(l.price),
        },
      },
    };
  });
  return { id: 0, userId: 0, updatedAt: now, items, totalItems, cartTotal: String(cartTotal) };
}
