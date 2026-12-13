import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import ProductContent from "@/components/ProductContent";
import { productContent } from "@/lib/product-seo";
import { safeSeoText } from "@/lib/product-jsonld";

const product: any = {
  name: "French Vanilla",
  description: "Smooth vanilla coffee",
  variants: [
    { id: 1, weightGrams: 50, isActive: true },
    { id: 2, weightGrams: 100, isActive: true },
  ],
  aboutHtml: "<p>Creamy and smooth.</p><script>alert(1)</script>",
  howToHot: "Add 2 teaspoons to a mug\nPour hot water",
  howToCold: "Dissolve in warm water\nAdd ice and cold milk",
  details: { type: "Instant coffee", cups_per_pack: "50", shelf_life: "" },
  faqs: [{ q: "Is it sweet?", a: "Mildly." }],
};
const render = (p = product) => renderToStaticMarkup(createElement(ProductContent as any, { product: p, content: undefined }));

describe("product page sections", () => {
  it("has About, How to make (hot and cold), Product details and FAQs in order", () => {
    const html = render();
    const order = ["About French Vanilla", "How to make French Vanilla", "Hot coffee", "Cold coffee", "Product details", "French Vanilla FAQs"].map((t) => html.indexOf(t));
    expect(order.every((i) => i > -1)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(html).toMatch(/<h3[^>]*>Hot coffee<\/h3>/);
  });

  it("builds the details table from the details column and every variant weight", () => {
    const html = render();
    expect(html).toContain("<table");
    expect(html).toContain("50g, 100g");
    expect(html).toContain("Instant coffee");
    expect(html).not.toContain("Shelf life"); // empty values are not shown
  });

  it("strips scripts from admin-written about HTML", () => {
    const html = render();
    expect(html).toContain("Creamy and smooth.");
    expect(html).not.toContain("<script>alert");
  });

  it("falls back to the plain description when there is no about HTML", () => {
    expect(render({ ...product, aboutHtml: null })).toContain("Smooth vanilla coffee");
  });

  it("never shows brewing methods that do not apply to instant coffee", () => {
    const page = readFileSync(new URL("../src/app/(shop)/product/[slug]/page.tsx", import.meta.url), "utf8");
    expect(page).not.toMatch(/BrewingGuide/);
    const details = readFileSync(new URL("../src/components/ProductDetails.tsx", import.meta.url), "utf8");
    expect(details).not.toMatch(/Direct Trade|Carbon Neutral/);
    expect(details).toContain("Delivery across India");
  });
});

describe("unconfirmed claims", () => {
  it("only allows 100% Arabica wording when the product is marked 100% Arabica", () => {
    expect(safeSeoText("French Vanilla – 100% Arabica", "French Vanilla", false)).toBe("French Vanilla");
    expect(safeSeoText("French Vanilla – 100% Arabica", "French Vanilla", true)).toBe("French Vanilla – 100% Arabica");
    expect(safeSeoText(undefined, "fallback", true)).toBe("fallback");
  });

  it("fallback SEO copy makes no Arabica claim until the client confirms it, and never for Extra Strong", () => {
    for (const [slug, c] of Object.entries(productContent)) {
      expect(`${c.title} ${c.description}`, slug).not.toMatch(/100% Arabica/i);
    }
    expect(JSON.stringify(productContent["extra-strong"])).toContain("70% coffee and 30% chicory");
  });

  it("has no FREEZ DRIED typo", () => {
    expect(JSON.stringify(productContent)).not.toMatch(/FREEZ DRIED/i);
  });
});

import { introText } from "@/lib/product-jsonld";

describe("product intro", () => {
  const long =
    "CAFFIA Instant Coffee Powder Pack of 3 | Premium Combo - Original Classic, Turkish Hazelnut, French Vanilla | 100% Arabica Beans | Delicious Assorted Flavours | Ready in Seconds | Makes 75 cups | 50gm Each| Hot & Cold Brew";

  it("keeps whole phrases only and stays short enough for two lines", () => {
    const out = introText(long);
    expect(out.length).toBeLessThanOrEqual(120);
    expect(out).toBe("CAFFIA Instant Coffee Powder Pack of 3 · Premium Combo - Original Classic, Turkish Hazelnut, French Vanilla");
    expect(out).not.toContain("…");
  });

  it("returns a short description untouched and handles empty text", () => {
    expect(introText("Smooth vanilla coffee")).toBe("Smooth vanilla coffee");
    expect(introText(undefined)).toBe("");
  });

  it("cuts a single very long phrase at a word boundary", () => {
    const out = introText("word ".repeat(60));
    expect(out.length).toBeLessThanOrEqual(120);
    expect(out.endsWith("…")).toBe(true);
    expect(out).not.toMatch(/wor…$/);
  });
});
