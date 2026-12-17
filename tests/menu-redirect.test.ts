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

// Replaces the earlier "lead with Hazelnut" wording: the 17 Dec 2026 SEO brief (section 2.1) keeps
// the live title and asks for the H1 "Turkish Hazelnut Instant Coffee".
describe("hazelnut product copy", () => {
  it("title, description and heading follow the SEO brief", () => {
    const c = productContent["turkish-hazelnut"];
    expect(c.title).toBe("Turkish Hazelnut Instant Coffee 50g & 100g");
    expect(c.description).toMatch(/^Hazelnut instant coffee with a nutty, rich flavour/);
    expect(c.h1).toBe("Turkish Hazelnut Instant Coffee");
  });
});
