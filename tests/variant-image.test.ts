import { describe, expect, it } from "vitest";
import { variantImage } from "@/lib/variant-image";

const productImage = "https://img/product.webp";

describe("variantImage", () => {
  it("shows the variant's own image when it has one", () => {
    expect(variantImage({ imageUrl: "https://img/v50.webp" }, productImage)).toBe("https://img/v50.webp");
  });

  it("falls back to the product image when the variant has none", () => {
    expect(variantImage({ imageUrl: null }, productImage)).toBe(productImage);
    expect(variantImage({}, productImage)).toBe(productImage);
    expect(variantImage({ imageUrl: "  " }, productImage)).toBe(productImage);
    expect(variantImage(undefined, productImage)).toBe(productImage);
  });
});
