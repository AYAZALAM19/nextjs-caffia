import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import ProductContent from "@/components/ProductContent";
import { productContent } from "@/lib/product-seo";
import { posts } from "@/lib/blog";
import { site } from "@/lib/site";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({}), notFound: () => {} }));
vi.mock("@/lib/api/products", () => ({
  getProducts: async () => ({ data: [{ slug: "extra-strong", isActive: true }] }),
  getProductUpdatedAt: async () => "2026-12-16T08:17:35.102Z",
}));

const render = (slug: string, faqs?: { q: string; a: string }[]) =>
  renderToStaticMarkup(
    createElement(ProductContent as any, {
      product: { slug, name: slug, description: "d", variants: [], faqs },
      content: productContent[slug],
    })
  );
const lower = (slug: string) => (productContent[slug].intro ?? "").toLowerCase();

describe("keywords in the product intro", () => {
  it.each([
    ["extra-strong", ["extra strong coffee powder", "strong instant coffee"]],
    ["turkish-hazelnut", ["hazelnut coffee powder"]],
    ["french-vanilla", ["vanilla coffee powder", "french vanilla cold coffee"]],
    ["original-classic", ["classic instant coffee"]],
  ])("%s", (slug, phrases) => {
    for (const p of phrases) expect(lower(slug)).toContain(p);
  });

  it("hazelnut title and H1 lead with Hazelnut Instant Coffee", () => {
    const c = productContent["turkish-hazelnut"];
    expect(c.title.startsWith("Hazelnut Instant Coffee")).toBe(true);
    expect(c.h1!.startsWith("Hazelnut Instant Coffee")).toBe(true);
    expect(`${c.title} | Caffia`.length).toBeLessThanOrEqual(60);
  });
});

describe("new FAQs are added on top of what the admin saved", () => {
  const admin = [{ q: "Admin question?", a: "Admin answer." }];

  it("extra strong gets the strength and ratio questions", () => {
    const html = render("extra-strong", admin);
    expect(html).toContain("Admin question?");
    expect(html).toContain("Is Caffia Extra Strong stronger than regular instant coffee?");
    expect(html).toContain("What is the coffee to chicory ratio in Caffia Extra Strong?");
    expect(html).toContain("70:30");
  });

  it("french vanilla gets the cold coffee question", () => {
    expect(render("french-vanilla", admin)).toContain("How do I make French vanilla cold coffee?");
  });

  it("does not repeat a question the admin already has", () => {
    const q = "What is the coffee to chicory ratio in Caffia Extra Strong?";
    const html = render("extra-strong", [{ q, a: "Admin ratio." }]);
    expect(html.split(`>${q}<`)).toHaveLength(2);
    expect(html).toContain("Admin ratio.");
  });
});

describe("internal links", () => {
  it.each([
    ["extra-strong", ["how-to-make-strong-coffee-at-home"]],
    ["turkish-hazelnut", ["hazelnut-coffee-at-home", "how-to-make-cold-coffee-with-instant-coffee"]],
    ["french-vanilla", ["vanilla-latte-at-home-without-machine", "how-to-make-cold-coffee-with-instant-coffee"]],
    ["original-classic", ["how-to-make-cold-coffee-with-instant-coffee"]],
    ["instant-coffee-combo-pack", ["hazelnut-coffee-at-home", "vanilla-latte-at-home-without-machine", "how-to-make-cold-coffee-with-instant-coffee"]],
  ])("%s links to its guides, once each", (slug, guides) => {
    const html = render(slug);
    for (const g of guides) expect(html.split(`href="/blog/${g}"`), g).toHaveLength(2);
  });

  it("every post links to its product with descriptive anchor text", async () => {
    const Page = (await import("@/app/(shop)/blog/[slug]/page")).default;
    for (const post of posts) {
      const html = renderToStaticMarkup(await Page({ params: Promise.resolve({ slug: post.slug }) }));
      expect(html, post.slug).toMatch(new RegExp(`href="/product/${post.productSlug}">${post.productAnchor}</a>`));
      expect(post.productAnchor).toMatch(/coffee/i);
    }
  });

  it("the cold coffee post also links to both flavoured coffees", async () => {
    const Page = (await import("@/app/(shop)/blog/[slug]/page")).default;
    const html = renderToStaticMarkup(await Page({ params: Promise.resolve({ slug: "how-to-make-cold-coffee-with-instant-coffee" }) }));
    expect(html).toContain('href="/product/french-vanilla"');
    expect(html).toContain('href="/product/turkish-hazelnut"');
  });
});

describe("brand and crawling", () => {
  it("lists the misspellings people search for", () => {
    for (const n of ["Cafia", "Coffia", "Kaffia", "Caffia Coffee"]) expect(site.alternateName).toContain(n);
  });

  it("sitemap dates every entry and leaves private routes out", async () => {
    const entries = await sitemap();
    for (const e of entries) expect(e.lastModified, e.url).toBeTruthy();
    expect(entries.map((e) => e.url).join(" ")).not.toMatch(/\/(login|register|cart|menu|admin|checkout|profile)\b/);
  });

  it("robots keeps private routes blocked", () => {
    const rule = robots().rules as any;
    for (const p of ["/login", "/cart", "/checkout", "/api/"]) expect(rule.disallow).toContain(p);
  });
});
