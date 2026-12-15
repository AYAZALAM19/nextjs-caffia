import { describe, it, expect } from "vitest";
import { galleryImages } from "@/lib/product-gallery";

describe("galleryImages", () => {
  it("puts the primary image first, then every extra image (5 total, none dropped)", () => {
    const out = galleryImages("/p.webp", ["/a.webp", "/b.webp", "/c.webp", "/d.webp"]);
    expect(out).toEqual(["/p.webp", "/a.webp", "/b.webp", "/c.webp", "/d.webp"]);
  });
  it("does not repeat the primary if it is also in images", () => {
    expect(galleryImages("/p.webp", ["/p.webp", "/a.webp"])).toEqual(["/p.webp", "/a.webp"]);
  });
  it("ignores blanks and duplicates", () => {
    expect(galleryImages("", ["/a.webp", " ", "/a.webp", null as any])).toEqual(["/a.webp"]);
  });
  it("handles missing images", () => {
    expect(galleryImages("/p.webp", undefined)).toEqual(["/p.webp"]);
  });
});
