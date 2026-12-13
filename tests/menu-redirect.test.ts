import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import nextConfig from "../next.config.mjs";
import sitemap from "@/app/sitemap";
import { productContent } from "@/lib/product-seo";


const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

describe("menu page is replaced by the shop", () => {
  it("/menu permanently redirects to /product", async () => {
    const redirects = await (nextConfig as any).redirects();
    expect(redirects).toContainEqual({ source: "/menu", destination: "/product", permanent: true });
  });

  it("no longer appears in the top menu, footer, sitemap or order links", async () => {
    expect(read("src/components/layout/Header.tsx")).not.toMatch(/href: "\/menu"/);
    expect(read("src/components/layout/Footer.tsx")).not.toMatch(/href: "\/menu"/);
    expect(read("src/app/(shop)/profile/orders/page.tsx")).not.toContain('href="/menu"');
    const urls = (await sitemap()).map((e) => e.url);
    expect(urls.some((u) => u.endsWith("/menu"))).toBe(false);
    expect(urls).toContain("https://caffia.in/product");
  });
});

describe("hazelnut product leads with the word people search", () => {
  it("title, description and heading start with Hazelnut; Turkish comes after", () => {
    const c = productContent["turkish-hazelnut"];
    expect(c.title).toMatch(/^Hazelnut Coffee Powder/);
    expect(c.title).toContain("Turkish Hazelnut");
    expect(c.description).toMatch(/^Hazelnut coffee powder/i);
    expect(c.h1).toBe("Hazelnut Instant Coffee (Turkish Hazelnut)");
  });
});
