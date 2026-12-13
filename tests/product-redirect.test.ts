import { describe, expect, it } from "vitest";
import { lowercaseProductPath } from "@/lib/product-redirect";

describe("lowercase product redirect", () => {
  it("returns the lowercase path when a /product URL has capitals", () => {
    expect(lowercaseProductPath("/product/French-Vanilla")).toBe("/product/french-vanilla");
    expect(lowercaseProductPath("/product/category/Coffee/Extra-Strong")).toBe("/product/category/coffee/extra-strong");
  });

  it("leaves already lowercase and non-product paths alone", () => {
    expect(lowercaseProductPath("/product/french-vanilla")).toBeNull();
    expect(lowercaseProductPath("/product")).toBeNull();
    expect(lowercaseProductPath("/About")).toBeNull();
  });
});
