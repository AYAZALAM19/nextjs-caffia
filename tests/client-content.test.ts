import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { site } from "@/lib/site";

vi.mock("next/navigation", () => ({ usePathname: () => "/page", notFound: () => { throw new Error("NEXT_NOT_FOUND"); } }));
vi.mock("next-auth/react", () => ({ useSession: () => ({ status: "unauthenticated" }) }));

const render = (component: ComponentType) => renderToStaticMarkup(createElement(component));

const sourceFiles = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? sourceFiles(path) : /\.(tsx?|jsx?)$/.test(name) ? [path] : [];
  });

describe("contact details (client's Contact Us document)", () => {
  it("are the single source of truth", () => {
    expect(site.email).toBe("hellocaffia@gmail.com");
    expect(site.phone).toBe("+91-99875-93874");
    expect(site.address).toMatchObject({ addressLocality: "Mumbai", postalCode: "400102", addressCountry: "IN" });
    expect(site.address.streetAddress).toContain("Sahara Sangam");
  });

  it("have no old phone, email or Pune address left anywhere in the source", () => {
    const stale = /99875[ -]?45874|salescaffia|MG Road/i;
    const src = fileURLToPath(new URL("../src", import.meta.url));
    expect(sourceFiles(src).filter((file) => stale.test(readFileSync(file, "utf8")))).toEqual([]);
  });
});

describe("footer", () => {
  it("links to the policies, blog and sitemap, with a working email link", async () => {
    const html = render((await import("@/components/layout/Footer")).default);
    for (const href of ["/privacy-policy", "/terms-and-conditions", "/shipping-policy", "/returns-policy", "/blog", "/about", "/contact", "/sitemap.xml"]) {
      expect(html).toContain(`href="${href}"`);
    }
    expect(html).toContain('href="mailto:hellocaffia@gmail.com"');
    expect(html).toContain('href="tel:+919987593874"');
  });
});

describe("policy pages", () => {
  it("shipping policy states the charge and timeline, without services the store lacks", async () => {
    const html = render((await import("@/app/(static)/shipping-policy/page")).default);
    expect(html).toContain("₹100");
    expect(html).toMatch(/3–7 business days/);
    expect(html).toMatch(/cannot be cancelled/);
    expect(html).not.toMatch(/cash on delivery|\bCOD\b|international/i);
  });

  it("privacy policy names the real data practices and how to reach us", async () => {
    const html = render((await import("@/app/(static)/privacy-policy/page")).default);
    for (const term of ["Razorpay", "Google Analytics", "Microsoft Clarity", "hellocaffia@gmail.com", "Caffia Foods Corporation Pvt. Ltd."]) {
      expect(html).toContain(term);
    }
    expect(html).toMatch(/do not store your card/i);
    expect(html).not.toMatch(/shopify|newsletter|we sell your/i);
  });

  it("terms drop the Shopify claim and the drafting note", async () => {
    const html = render((await import("@/app/(static)/terms-and-conditions/page")).default);
    expect(html).toContain("Caffia Foods Corporation Pvt. Ltd.");
    expect(html).toContain("Mumbai");
    expect(html).not.toMatch(/shopify|language and formatting revision/i);
  });

  it("returns policy drops products and payment methods Caffia does not offer", async () => {
    const html = render((await import("@/app/(static)/returns-policy/page")).default);
    expect(html).toContain("12 hours");
    expect(html).not.toMatch(/frother|apparel|cash-on-delivery/i);
  });
});

describe("blog", () => {
  it("has 2-4 unique posts, each pointing at a real product", async () => {
    const { posts } = await import("@/lib/blog");
    expect(posts.length).toBeGreaterThanOrEqual(2);
    expect(posts.length).toBeLessThanOrEqual(4);
    for (const key of ["slug", "title", "description"] as const) {
      expect(new Set(posts.map((p) => p[key])).size).toBe(posts.length);
    }
    for (const post of posts) {
      expect(post.slug).toMatch(/^[a-z0-9-]+$/);
      expect(post.description.length).toBeLessThanOrEqual(160);
      expect(["french-vanilla", "turkish-hazelnut", "original-classic", "extra-strong"]).toContain(post.productSlug);
    }
  });

  it("is indexable and lists every post", async () => {
    const page = await import("@/app/(shop)/blog/page");
    const { posts } = await import("@/lib/blog");
    expect(page.metadata).not.toHaveProperty("robots");
    const html = render(page.default);
    for (const post of posts) expect(html).toContain(`href="/blog/${post.slug}"`);
  });

  it("post pages have one h1, a product link, canonical URL and BlogPosting data", async () => {
    const page = await import("@/app/(shop)/blog/[slug]/page");
    const { posts } = await import("@/lib/blog");
    for (const post of posts) {
      const params = Promise.resolve({ slug: post.slug });
      const html = renderToStaticMarkup(await page.default({ params }));
      expect(html.match(/<h1/g)).toHaveLength(1);
      expect(html).toContain(`href="/product/${post.productSlug}"`);
      expect(html).toContain('"@type":"BlogPosting"');
      const meta = await page.generateMetadata({ params });
      expect(meta.alternates?.canonical).toBe(`/blog/${post.slug}`);
    }
    await expect(page.default({ params: Promise.resolve({ slug: "missing" }) })).rejects.toThrow("NEXT_NOT_FOUND");
  });
});

describe("sitemap", () => {
  it("includes the blog and policy pages", async () => {
    vi.doMock("@/lib/api/products", () => ({ getProducts: async () => ({ data: [] }) }));
    const urls = (await (await import("@/app/sitemap")).default()).map((entry) => entry.url);
    const { posts } = await import("@/lib/blog");
    for (const path of ["/blog", "/privacy-policy", "/shipping-policy", "/terms-and-conditions", ...posts.map((p) => `/blog/${p.slug}`)]) {
      expect(urls).toContain(`https://caffia.in${path}`);
    }
  });
});
