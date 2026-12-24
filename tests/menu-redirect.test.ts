import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import nextConfig from "../next.config.mjs";
import sitemap from "@/app/sitemap";
import { productContent } from "@/lib/product-seo";


const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

describe("menu page is replaced by the shop", () => {
  it("/menu permanently redirects to /product", async () => {
    // next.config.mjs is a function of the build phase (it guards `next dev`), so ask it for a production build
    const config = typeof nextConfig === "function" ? (nextConfig as any)("phase-production-build") : nextConfig;
    const redirects = await (config as any).redirects();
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

// The 19 Dec 2026 brief replaces the 17 Dec wording: title and H1 lead with "Hazelnut Instant Coffee".
describe("hazelnut product copy", () => {
  it("title, description and heading follow the SEO brief", () => {
    const c = productContent["turkish-hazelnut"];
    expect(c.title).toBe("Hazelnut Instant Coffee Powder (Turkish Hazelnut)");
    expect(c.description).toMatch(/^Hazelnut instant coffee with a nutty, rich flavour/);
    expect(c.h1).toBe("Hazelnut Instant Coffee Powder (Turkish Hazelnut)");
  });
});
