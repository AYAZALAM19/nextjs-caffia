import { beforeEach, describe, expect, it, vi } from "vitest";
import { getProducts } from "@/lib/api/products";
import sitemap from "@/app/sitemap";
import { knownProductSlugs } from "@/lib/product-slugs";
import { posts, recipeJsonLd } from "@/lib/blog";
import { organizationJsonLd } from "@/lib/organization-jsonld";
import { standardShippingDetails } from "@/lib/site";

vi.mock("@/lib/api/products", () => ({ getProducts: vi.fn() }));
const mocked = vi.mocked(getProducts);
const urls = async () => (await sitemap()).map((e) => e.url);

describe("sitemap products", () => {
  beforeEach(() => mocked.mockReset());

  it("still lists every known product when the API is down", async () => {
    mocked.mockResolvedValue({ data: [], page: 1, limit: 10, total: 0, failed: true });
    const list = await urls();
    for (const slug of knownProductSlugs) expect(list).toContain(`https://caffia.in/product/${slug}`);
  });

  it("uses the API list and updatedAt when the API works", async () => {
    mocked.mockResolvedValue({
      data: [{ slug: "extra-strong", isActive: true, updatedAt: "2026-12-10T00:00:00.000Z" }],
      page: 1, limit: 10, total: 1,
    } as any);
    const entries = await sitemap();
    const products = entries.filter((e) => e.url.includes("/product/"));
    expect(products).toHaveLength(1);
    expect(products[0].lastModified).toBe("2026-12-10T00:00:00.000Z");
  });
});

describe("shipping schema", () => {
  it("declares the dispatch and delivery times the client confirmed", () => {
    const t = (standardShippingDetails as any).deliveryTime;
    expect([t.handlingTime.minValue, t.handlingTime.maxValue]).toEqual([1, 1]);
    expect([t.transitTime.minValue, t.transitTime.maxValue]).toEqual([3, 7]);
    expect(t.cutoffTime).toBe("14:00:00+05:30");
    expect(t.businessDays.dayOfWeek.map((d: string) => d.split("/").pop())).toEqual(
      ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
    );
  });
});

describe("Store schema", () => {
  const node = organizationJsonLd() as any;

  it("is a Store with the brand name, phone, address and logo", () => {
    expect(node["@type"]).toBe("Store");
    expect(node.name).toBe("Caffia");
    expect(node.alternateName).toContain("Caffia Coffee");
    expect(node.telephone).toBeTruthy();
    expect(node.address["@type"]).toBe("PostalAddress");
    expect(node.logo.url).toContain("https://caffia.in/");
  });

  it("publishes no placeholder or empty values", () => {
    expect(node).not.toHaveProperty("openingHoursSpecification");
    expect(node.sameAs).not.toContain("");
    expect(JSON.stringify(node)).not.toMatch(/TODO|placeholder/i);
  });
});

describe("Recipe schema", () => {
  const recipeSlugs = [
    "hazelnut-coffee-at-home",
    "vanilla-latte-at-home-without-machine",
    "how-to-make-cold-coffee-with-instant-coffee",
    "how-to-make-strong-coffee-at-home",
  ];

  it.each(recipeSlugs)("%s has a complete recipe taken from the post", (slug) => {
    const post = posts.find((p) => p.slug === slug)!;
    const r = recipeJsonLd(post) as any;
    expect(r["@type"]).toBe("Recipe");
    expect(r.author).toEqual({ "@type": "Organization", name: "Caffia" });
    expect(r.datePublished).toBe(post.date);
    expect(r.recipeIngredient.length).toBeGreaterThan(1);
    const allSteps = post.sections.flatMap((s) => s.steps ?? []);
    expect(r.recipeInstructions.length).toBeGreaterThan(1);
    for (const step of r.recipeInstructions) {
      expect(step["@type"]).toBe("HowToStep");
      expect(allSteps).toContain(step.text);
    }
  });

  it("only claims a total time where the post states one", () => {
    const timed = posts.filter((p) => (recipeJsonLd(p) as any)?.totalTime).map((p) => p.slug);
    expect(timed).toEqual(["how-to-make-cold-coffee-with-instant-coffee"]);
  });

  it("a post without steps gets no Recipe", () => {
    expect(recipeJsonLd({ ...posts[0], sections: [] })).toBeNull();
  });
});
