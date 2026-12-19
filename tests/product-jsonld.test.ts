import { describe, expect, it } from "vitest";
import { productJsonLd } from "@/lib/product-jsonld";
import type { ProductDetailsResponse } from "@/lib/types/product";

const variant = (over: Record<string, unknown>) => ({
  id: 1,
  weightGrams: 50,
  price: "199",
  stock: 10,
  sku: "FV-50",
  isActive: true,
  ...over,
});

const product = {
  id: 1,
  name: "French Vanilla",
  slug: "french-vanilla",
  description: "Smooth coffee",
  category: "coffee",
  imageUrl: "https://example.com/a.jpg",
  images: [],
  variants: [
    variant({}),
    variant({ id: 2, weightGrams: 100, price: "349", stock: 0, sku: "FV-100" }),
    variant({ id: 3, weightGrams: 250, isActive: false }),
  ],
} as unknown as ProductDetailsResponse;

type Offer = Record<string, any>;
const offers = (): Offer[] => {
  const node = productJsonLd(product, "French-Vanilla").find((n: any) => n["@type"] === "Product") as any;
  return node.offers;
};

describe("product structured data", () => {
  it("has one offer per active pack size with price and availability", () => {
    expect(offers().map((o) => [o.price, o.availability])).toEqual([
      ["199.00", "https://schema.org/InStock"],
      ["349.00", "https://schema.org/OutOfStock"],
    ]);
  });

  // Search Console: Missing field "shippingDetails" (in "offers")
  it("every offer declares free shipping within India", () => {
    for (const offer of offers()) {
      expect(offer.shippingDetails).toEqual({
        "@type": "OfferShippingDetails",
        shippingRate: { "@type": "MonetaryAmount", value: 100, currency: "INR" },
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "IN" },
        deliveryTime: expect.objectContaining({ "@type": "ShippingDeliveryTime" }),
      });
    }
  });

  it("keeps the return policy on every offer", () => {
    for (const offer of offers()) {
      expect(offer.hasMerchantReturnPolicy?.["@type"]).toBe("MerchantReturnPolicy");
    }
  });
});
