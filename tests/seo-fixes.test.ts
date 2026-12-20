import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { legacyProductSlugs } from "@/lib/product-redirect";
import { knownProductSlugs } from "@/lib/product-slugs";
import { productContent } from "@/lib/product-seo";
import { displayName } from "@/lib/product-names";
import { productJsonLd } from "@/lib/product-jsonld";
import { posts } from "@/lib/blog";
import ProductContent from "@/components/ProductContent";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({}) }));

const BUNDLE = "og-bundle-turkish-hazelnut-50gms-french-vanilla-50gms-original-classic-50-gms";

describe("0.1 / 0.2 old product URLs", () => {
  it("redirects the old slugs straight to a live product (one hop)", () => {
    expect(legacyProductSlugs.turkishhazelnut).toBe("turkish-hazelnut");
    expect(legacyProductSlugs[BUNDLE]).toBe("instant-coffee-combo-pack");
    expect(legacyProductSlugs["og-bundle-coffee-combo"]).toBe("instant-coffee-combo-pack");
    expect(legacyProductSlugs["instant-coffee-combo-pack-of-3"]).toBe("instant-coffee-combo-pack");
  });

  it("never chains: no redirect target is itself redirected, and every target is a known product", () => {
    for (const [from, to] of Object.entries(legacyProductSlugs)) {
      expect(legacyProductSlugs[to], from).toBeUndefined();
      expect(knownProductSlugs, from).toContain(to);
    }
  });
});

describe("combo slug changed from pack to instant-coffee-combo-pack", () => {
  it("/product/pack and the old bundle URL go straight to the new slug", () => {
    expect(legacyProductSlugs.pack).toBe("instant-coffee-combo-pack");
    expect(legacyProductSlugs[BUNDLE]).toBe("instant-coffee-combo-pack");
    expect(knownProductSlugs).toContain("instant-coffee-combo-pack");
    expect(knownProductSlugs).not.toContain("pack");
  });
});

describe("0.3 slugs cannot drift apart silently", () => {
  const files = (dir: string): string[] =>
    readdirSync(dir).flatMap((f) => {
      const p = join(dir, f);
      return statSync(p).isDirectory() ? files(p) : /\.(ts|tsx)$/.test(f) ? [p] : [];
    });

  it("every hardcoded /product/<slug> link in src is a known product slug", () => {
    const bad: string[] = [];
    for (const file of files(join(process.cwd(), "src"))) {
      const src = readFileSync(file, "utf8");
      for (const m of src.matchAll(/["'`]\/product\/([a-z0-9][a-z0-9-]*)/g)) {
        if (m[1] === "category") continue;
        if (!knownProductSlugs.includes(m[1])) bad.push(`${file}: /product/${m[1]}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it("every slug-keyed content entry and blog product link points at a known product", () => {
    for (const slug of Object.keys(productContent)) expect(knownProductSlugs, slug).toContain(slug);
    for (const post of posts) expect(knownProductSlugs, post.slug).toContain(post.productSlug);
  });
});

const emptyHazelnut: any = {
  id: 6,
  name: "Turkish Hazelnut",
  slug: "turkish-hazelnut",
  description: "CAFFIA Turkish Hazelnut Premium Instant Coffee | 100% Arabica | Freeze Dried Coffee Powder",
  variants: [
    { id: 1, weightGrams: 50, isActive: true },
    { id: 2, weightGrams: 100, isActive: true },
  ],
  aboutHtml: null,
  howToHot: null,
  howToCold: null,
  details: null,
  faqs: null,
};
const render = (product: any, slug: string) =>
  renderToStaticMarkup(createElement(ProductContent as any, { product, content: productContent[slug] }));
const h2 = (html: string) => [...html.matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map((m) => m[1].replace(/<[^>]+>/g, ""));

describe("2.1 / 2.2 Turkish Hazelnut page", () => {
  const c = productContent["turkish-hazelnut"];

  it("has the agreed H1, description and a title that leads with Hazelnut Instant Coffee", () => {
    expect(c.h1).toBe("Hazelnut Instant Coffee Powder (Turkish Hazelnut)");
    expect(c.title).toBe("Hazelnut Instant Coffee Powder (Turkish Hazelnut)");
    expect(c.description).toBe(
      "Hazelnut instant coffee with a nutty, rich flavour and a smooth medium roast. Freeze dried, good hot or cold. 50g and 100g jars."
    );
  });

  it("brings the long content, recipes and FAQs back even when the database row is empty", () => {
    const html = render(emptyHazelnut, "turkish-hazelnut");
    expect(h2(html)).toEqual(["About Turkish Hazelnut", "How to make Turkish Hazelnut", "Product details", "Turkish Hazelnut FAQs", "Related guides"]);
    expect(html).toContain("freeze dried instant coffee with a nutty hazelnut flavour");
    expect(html).toContain("Stir in 1 tablespoon of hot water until dissolved.");
    expect(html).toContain("Fill a glass with ice and add 120 ml of chilled milk.");
    expect(html).toContain("What does hazelnut coffee taste like?");
    expect(html).toContain("Is this the same as Turkish coffee?");
    expect(html).toContain('"@type":"FAQPage"');
    expect(html).toContain("50g, 100g");
  });

  it("FAQPage JSON-LD is valid JSON with all four questions", () => {
    const html = render(emptyHazelnut, "turkish-hazelnut");
    const json = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)![1].replace(/\\u003c/g, "<"));
    expect(json["@type"]).toBe("FAQPage");
    expect(json.mainEntity).toHaveLength(4);
  });

  it("database content still wins over the repo fallback", () => {
    const html = render({ ...emptyHazelnut, aboutHtml: "<p>Admin wrote this.</p>", faqs: [{ q: "Admin question?", a: "Admin answer." }] }, "turkish-hazelnut");
    expect(html).toContain("Admin wrote this.");
    expect(html).not.toContain("nutty hazelnut flavour");
    expect(html).toContain("Admin question?");
    expect(html).not.toContain("What does hazelnut coffee taste like?");
  });
});

describe("1.3 / 1.6 recipe link after How to make", () => {
  const product: any = { ...emptyHazelnut, howToHot: "Add coffee", howToCold: "Add ice" };

  it.each([
    ["french-vanilla", "/blog/vanilla-latte-at-home-without-machine"],
    ["turkish-hazelnut", "/blog/hazelnut-coffee-at-home"],
    ["extra-strong", "/blog/how-to-make-strong-coffee-at-home"],
    ["original-classic", "/blog/how-to-make-cold-coffee-with-instant-coffee"],
  ])("%s links to %s right after the How to make section", (slug, href) => {
    expect(posts.map((p) => `/blog/${p.slug}`)).toContain(href);
    const html = render(product, slug);
    const link = html.indexOf(`href="${href}"`);
    expect(link).toBeGreaterThan(html.indexOf("How to make"));
    expect(link).toBeLessThan(html.indexOf("Product details") === -1 ? Infinity : html.indexOf("Product details"));
  });

  it("French Vanilla uses the agreed sentence", () => {
    const html = render(product, "french-vanilla").replace(/<[^>]+>/g, "");
    expect(html).toContain("Want a cafe-style cup? Try our vanilla latte recipe.");
  });

  it("pages without a recipe link (combo, agglo) do not get one", () => {
    expect(render(product, "agglo-classic")).not.toContain('href="/blog/');
  });
});

describe("1.4 combo pack naming", () => {
  it("uses OG Bundle in headings, but leaves the stored name alone", () => {
    expect(displayName("instant-coffee-combo-pack", "OG Bundle Turkish Hazelnut 50Gms | French Vanilla 50Gms")).toBe("OG Bundle");
    expect(displayName("french-vanilla", "French Vanilla")).toBe("French Vanilla");
    const html = render({ ...emptyHazelnut, name: "OG Bundle Turkish Hazelnut 50Gms | French Vanilla 50Gms", slug: "instant-coffee-combo-pack", howToHot: "a", howToCold: "b" }, "instant-coffee-combo-pack");
    expect(h2(html)).toContain("About OG Bundle");
    expect(h2(html)).toContain("How to make OG Bundle");
    expect(html).not.toContain("50Gms");
  });

  it("Product schema and breadcrumb use the short names", () => {
    const pack: any = { ...emptyHazelnut, name: "OG Bundle Turkish Hazelnut 50Gms | French Vanilla 50Gms", slug: "instant-coffee-combo-pack", imageUrl: "x", images: [], variants: [] };
    const [prod, crumbs] = productJsonLd(pack, "instant-coffee-combo-pack") as any[];
    expect(prod.name).toBe("Caffia OG Bundle Instant Coffee Combo Pack (3 x 50g)");
    expect(crumbs.itemListElement[2].name).toBe("OG Bundle");
  });

  it("other products keep their own name in the schema", () => {
    const fv: any = { ...emptyHazelnut, name: "French Vanilla", slug: "french-vanilla", imageUrl: "x", images: [], variants: [] };
    expect((productJsonLd(fv, "french-vanilla") as any[])[0].name).toBe("French Vanilla");
  });
});

describe("1.5 Original Classic subtitle", () => {
  it("is not called flavoured", () => {
    expect(productContent["original-classic"].intro).toBe("Original, classic instant coffee · Freeze dried · Medium roast · No chicory");
  });
});

describe("repo copy stays within the claims rules", () => {
  it("no 100% Arabica claim and no invented review or rating data", () => {
    // What visitors can read: titles, descriptions, about text and answered FAQs (an unanswered
    // question is never rendered)
    for (const [slug, c] of Object.entries(productContent)) {
      const shown = [c.title, c.description, c.h1, c.aboutHtml, ...(c.faq ?? []).filter((f) => f.a).flatMap((f) => [f.q, f.a])].join(" ");
      expect(shown, slug).not.toMatch(/100\s*%\s*Arabica/i);
    }
    expect(JSON.stringify(productContent)).not.toMatch(/aggregateRating|ratingValue/i);
  });
});
