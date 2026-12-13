// A pack size can have its own photo (different bottle). Without one, show the product image.
export function variantImage(variant: { imageUrl?: string | null } | undefined, productImage: string): string {
  const own = variant?.imageUrl?.trim();
  return own || productImage;
}
