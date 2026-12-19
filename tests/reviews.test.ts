import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { productJsonLd } from "@/lib/product-jsonld";
import { getReviews } from "@/lib/reviews";
import ProductReviews from "@/components/ProductReviews";
import { POST } from "@/app/api/reviews/route";

const product: any = {
  id: 8, name: "Extra Strong", slug: "extra-strong", description: "Bold", imageUrl: "x", images: [],
  variants: [{ id: 1, weightGrams: 50, price: "199", stock: 5, sku: "EXTRA-STRONG-50G", isActive: true }],
};
const review = { id: 1, name: "Asha", rating: 4, text: "Bold and smooth.", verified: true, createdAt: "2026-12-18T10:00:00.000Z" };
const none = { data: [], count: 0, average: 0 };

afterEach(() => vi.unstubAllGlobals());

describe("review structured data", () => {
  it("adds no rating or review when there is no approved review", () => {
    for (const r of [undefined, none]) {
      const json = JSON.stringify(productJsonLd(product, "extra-strong", r));
      expect(json).not.toMatch(/aggregateRating|ratingValue|"review"/);
    }
  });

  it("adds aggregateRating and review from the approved reviews only", () => {
    const [p] = productJsonLd(product, "extra-strong", { data: [review], count: 3, average: 4.333 }) as any[];
    expect(p.aggregateRating).toEqual({ "@type": "AggregateRating", ratingValue: "4.3", reviewCount: 3, bestRating: 5, worstRating: 1 });
    expect(p.review).toEqual([
      {
        "@type": "Review",
        author: { "@type": "Person", name: "Asha" },
        datePublished: "2026-12-18",
        reviewBody: "Bold and smooth.",
        reviewRating: { "@type": "Rating", ratingValue: 4, bestRating: 5, worstRating: 1 },
      },
    ]);
  });

  it("has a product level sku and brand", () => {
    const [p] = productJsonLd(product, "extra-strong") as any[];
    expect(p.sku).toBe("EXTRA-STRONG-50G");
    expect(p.brand.name).toBe("Caffia");
  });
});

describe("getReviews", () => {
  it("returns an empty summary when the API fails or does not have reviews yet", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn(async () => new Response("nope", { status: 404 })));
    expect(await getReviews(8)).toEqual(none);
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("down"); }));
    expect(await getReviews(8)).toEqual(none);
  });
});

describe("reviews section", () => {
  const render = (reviews: any) => renderToStaticMarkup(createElement(ProductReviews, { productId: 8, reviews }));

  it("shows approved reviews and a labelled form", () => {
    const html = render({ data: [review], count: 1, average: 4 });
    expect(html).toContain("Bold and smooth.");
    expect(html).toContain("Asha");
    expect(html).toContain("Verified buyer");
    expect(html).toMatch(/4\.0 out of 5/);
    for (const name of ["name", "rating", "text"]) expect(html).toContain(`name="${name}"`);
  });

  it("shows no average when there are no reviews", () => {
    const html = render(none);
    expect(html).toContain("No reviews yet");
    expect(html).not.toMatch(/\d\.\d out of 5|Rated \d/);
    expect(html).toContain("<form");
  });
});

describe("POST /api/reviews", () => {
  const req = (body: unknown) => new Request("http://x/api/reviews", { method: "POST", body: JSON.stringify(body) });

  it("forwards only the review fields, never approved or verified", async () => {
    const fetch = vi.fn(async (_url: string, _init: RequestInit) => new Response("{}", { status: 201 }));
    vi.stubGlobal("fetch", fetch);
    const res = await POST(req({ productId: 8, name: "Asha", rating: 5, text: "Good", approved: true, verified: true }));
    expect(res.status).toBe(201);
    expect(JSON.parse(fetch.mock.calls[0][1].body as string)).toEqual({ productId: 8, name: "Asha", rating: 5, text: "Good" });
  });

  it("drops bot submissions that fill the hidden field", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    const res = await POST(req({ productId: 8, name: "Bot", rating: 5, text: "spam", website: "http://spam" }));
    expect(res.status).toBe(201);
    expect(fetch).not.toHaveBeenCalled();
  });
});
