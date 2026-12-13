import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({}) }));
vi.mock("@/components/layout/Breadcrumb", () => ({ default: () => null }));
vi.mock("@/components/CoffeeCard", async () => {
  const { createElement } = await import("react");
  return { default: ({ product }: any) => createElement("h3", null, product.name) };
});
vi.mock("@/lib/api/products", () => ({
  getProducts: async () => ({ data: [{ id: 1, name: "French Vanilla", slug: "french-vanilla" }], failed: false }),
}));
vi.mock("@/app/(static)/contact/components/ContactForm", () => ({ default: () => null }));

const tags = (html: string, tag: string) => [...html.matchAll(new RegExp(`<${tag}[ >][^]*?</${tag}>`, "g"))].map((m) => m[0].replace(/<[^>]+>/g, ""));
const levels = (html: string) => [...html.matchAll(/<h([1-6])[ >]/g)].map((m) => Number(m[1]));
const noSkips = (html: string) => levels(html).every((l, i, a) => i === 0 || l <= a[i - 1] + 1);

describe("shop page /product", () => {
  it("has the agreed metadata, h1 and h2 sections", async () => {
    const mod = await import("@/app/(shop)/product/page");
    expect((mod.metadata as any).title.absolute).toBe("Buy Instant Coffee Powder Online in India | Caffia");
    expect(mod.metadata.description).toBe("Shop Caffia instant coffee powder online: French Vanilla, Turkish Hazelnut, Original Classic, Agglo Classic and Extra Strong. Delivered across India.");
    const html = renderToStaticMarkup(await mod.default());
    expect(tags(html, "h1")).toEqual(["Instant Coffee Powder – Shop All Flavours"]);
    expect(tags(html, "h2")).toEqual([
      "All Caffia instant coffees",
      "Which Caffia coffee is right for you?",
      "Freeze dried vs agglomerated instant coffee",
      "Instant coffee FAQs",
    ]);
    expect(html).toContain("<table");
    expect(noSkips(html)).toBe(true);
  });
});

describe("about page", () => {
  it("has the agreed metadata, h1 and h2s", async () => {
    const mod = await import("@/app/(static)/about/page");
    expect((mod.metadata as any).title.absolute).toBe("About Caffia | Premium Instant Coffee from India");
    expect(mod.metadata.description).toBe("Meet Caffia, an Indian premium instant coffee brand making French Vanilla, Turkish Hazelnut and Classic coffee for home and office.");
    const html = renderToStaticMarkup(mod.default());
    expect(tags(html, "h1")).toEqual(["The Caffia Story"]);
    expect(tags(html, "h2")).toEqual(["Who we are", "What makes our coffee different", "Ready to experience Caffia?"]);
    expect(noSkips(html)).toBe(true);
  });
});

describe("contact page", () => {
  it("has h1 Contact Caffia and the three h2s", async () => {
    const mod = await import("@/app/(static)/contact/page");
    const html = renderToStaticMarkup(mod.default());
    expect(tags(html, "h1")).toEqual(["Contact Caffia"]);
    expect(tags(html, "h2")).toEqual(expect.arrayContaining(["Bulk and office orders", "Gifting and combo packs", "Customer support"]));
    expect(noSkips(html)).toBe(true);
  });
});

describe("blog posts", () => {
  it("each post has a product link in the first 100 words and an FAQ section", async () => {
    const { posts } = await import("@/lib/blog");
    const Page = (await import("@/app/(shop)/blog/[slug]/page")).default;
    for (const post of posts) {
      const html = renderToStaticMarkup(await Page({ params: Promise.resolve({ slug: post.slug }) }));
      const text = html.slice(html.indexOf("<h1")).replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean);
      const firstWords = html.slice(html.indexOf("<h1")).split(/\s+/).slice(0, 130).join(" ");
      expect(firstWords, post.slug).toContain(`href="/product/${post.productSlug}"`);
      expect(text.length).toBeGreaterThan(100);
      expect(tags(html, "h2").some((h) => /FAQ|Frequently/i.test(h)), post.slug).toBe(true);
      expect(html, post.slug).toContain('"@type":"FAQPage"');
      expect(tags(html, "h1")).toHaveLength(1);
      expect(noSkips(html), post.slug).toBe(true);
    }
  });

  it("the cold coffee post has the new h2 sections and FAQ questions", async () => {
    const Page = (await import("@/app/(shop)/blog/[slug]/page")).default;
    const html = renderToStaticMarkup(await Page({ params: Promise.resolve({ slug: "how-to-make-cold-coffee-with-instant-coffee" }) }));
    const h2 = tags(html, "h2");
    for (const t of ["Cafe-style thick cold coffee", "Flavoured cold coffee: vanilla and hazelnut", "Best coffee powder for cold coffee"]) expect(h2).toContain(t);
    for (const q of ["Can I put coffee powder in cold water?", "What's the best coffee for cold coffee?", "Why is my cold coffee watery?"]) expect(html.replace(/&#x27;/g, "'")).toContain(q);
  });
});
