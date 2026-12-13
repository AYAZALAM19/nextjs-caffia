import { existsSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/blog" }));
vi.mock("@/components/layout/Breadcrumb", () => ({ default: () => null }));

describe("blog images", () => {
  it("every post has an image file that exists and alt text", async () => {
    const { posts } = await import("@/lib/blog");
    for (const post of posts) {
      expect(post.image, post.slug).toMatch(/^\/assets\/images\/blog\/.+\.svg$/);
      expect(existsSync(`public${post.image}`), post.slug).toBe(true);
      expect(post.imageAlt.length, post.slug).toBeGreaterThan(10);
    }
  });

  it("shows the image on the post, in its schema, and on the blog list", async () => {
    const { posts } = await import("@/lib/blog");
    const Post = (await import("@/app/(shop)/blog/[slug]/page")).default;
    for (const post of posts) {
      const html = renderToStaticMarkup(await Post({ params: Promise.resolve({ slug: post.slug }) }));
      expect(html, post.slug).toContain(post.image);
      expect(html, post.slug).toContain(`"image":"https://caffia.in${post.image}"`);
    }
    const list = renderToStaticMarkup((await import("@/app/(shop)/blog/page")).default());
    for (const post of posts) expect(list).toContain(post.image);
  });
});
