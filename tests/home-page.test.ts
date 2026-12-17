import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
vi.mock("@/lib/api/banners", () => ({ getBanners: async () => [] }));
// Data-fetching / client-only sections; the page's own structure is what is tested here.
vi.mock("@/components/landing/BannerSlider", () => ({ default: () => null }));
vi.mock("@/components/landing/PremiumCollection", async () => {
  const { createElement } = await import("react");
  return { default: () => createElement("section", null, createElement("h2", null, "Shop our premium instant coffee")) };
});
vi.mock("@/components/Newsletter", () => ({ default: () => null }));

const h = (html: string, tag: string) => [...html.matchAll(new RegExp(`<${tag}[^>]*>(.*?)</${tag}>`, "g"))].map((m) => m[1].replace(/<[^>]+>/g, ""));

describe("homepage", () => {
  it("has no old split hero and exactly one h1", async () => {
    const html = renderToStaticMarkup(await (await import("@/app/page")).default());
    expect(html).not.toContain("Shop Coffee</a>");
    expect(html).not.toContain("Rich taste");
    expect(h(html, "h1")).toEqual(["Premium instant coffee, cafe-style at home."]);
  });

  it("shows the h1 to visitors, right after the banner", async () => {
    const html = renderToStaticMarkup(await (await import("@/app/page")).default());
    const h1 = html.match(/<h1[^>]*>/)![0];
    expect(h1).not.toContain("sr-only");
    expect(html).not.toContain("sr-only");
    // nothing but the banner (mocked to render nothing) comes before it
    expect(html.indexOf("<h1")).toBeLessThan(html.indexOf("<h2"));
  });

  it("has the H2 sections in the agreed order", async () => {
    const html = renderToStaticMarkup(await (await import("@/app/page")).default());
    expect(h(html, "h2")).toEqual([
      "Shop our premium instant coffee",
      "Flavoured instant coffee for every mood",
      "Why choose Caffia instant coffee",
      "How to make Caffia instant coffee",
      "Instant coffee for offices and bulk orders",
      "About Caffia",
      "Coffee recipes from our blog",
      "Frequently asked questions",
    ]);
  });

  it("drops the unconfirmed claims", async () => {
    const html = renderToStaticMarkup(await (await import("@/app/page")).default());
    expect(html).not.toMatch(/Award winning|Global community|Direct trade/i);
  });

  it("links the flavour cards to products and the how-to to the cold coffee post", async () => {
    const html = renderToStaticMarkup(await (await import("@/app/page")).default());
    for (const slug of ["french-vanilla", "turkish-hazelnut", "original-classic", "extra-strong"]) {
      expect(html).toContain(`href="/product/${slug}"`);
    }
    expect(html).toContain('href="/blog/how-to-make-cold-coffee-with-instant-coffee"');
    expect(html).toContain('href="/contact"');
  });
});
