import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import BannerSlider from "@/components/landing/BannerSlider";
import type { Banner } from "@/lib/api/banners";

const banner = (id: number, extra: Partial<Banner> = {}): Banner => ({
  id,
  title: `Banner ${id}`,
  subtitle: null,
  description: null,
  imageUrl: `https://res.cloudinary.com/demo/image/upload/desk-${id}.jpg`,
  mobileImageUrl: null,
  linkUrl: `/product/item-${id}`,
  buttonText: null,
  showText: false,
  position: id,
  ...extra,
});

// What a crawler receives: the server-rendered HTML
const render = (banners: Banner[]) => renderToStaticMarkup(createElement(BannerSlider, { banners }));
const imgs = (html: string) => html.match(/<img\b[^>]*>/g) ?? [];

describe("BannerSlider", () => {
  it("renders nothing without banners", () => {
    expect(render([])).toBe("");
  });

  it("puts every slide's link and descriptive alt text in the HTML", () => {
    const html = render([banner(1, { subtitle: "Hazelnut offer" }), banner(2)]);
    expect(html).toContain('href="/product/item-1"');
    expect(html).toContain('href="/product/item-2"');
    expect(imgs(html)[0]).toContain('alt="Banner 1 - Hazelnut offer"');
    expect(imgs(html)[1]).toContain('alt="Banner 2"');
  });

  it("loads only one image per slide, picking the mobile one by screen width", () => {
    const html = render([banner(1, { mobileImageUrl: "https://res.cloudinary.com/demo/image/upload/mob-1.jpg" })]);
    expect(imgs(html)).toHaveLength(1);
    const source = html.match(/<source\b[^>]*>/)?.[0] ?? "";
    expect(source).toContain('media="(max-width: 767px)"');
    expect(source).toContain("mob-1.jpg");
  });

  it("loads the first banner eagerly with high priority and the rest lazily", () => {
    const [first, second] = imgs(render([banner(1), banner(2)]));
    expect(first).toContain('loading="eager"');
    expect(first.toLowerCase()).toContain('fetchpriority="high"');
    expect(second).toContain('loading="lazy"');
  });

  it("is full width with numbered slide buttons", () => {
    const html = render([banner(1), banner(2), banner(3)]);
    expect(html).not.toContain("page-container");
    for (const n of [1, 2, 3]) {
      expect(html).toMatch(new RegExp(`aria-label="Go to banner ${n}"[^>]*>(<[^>]+>)*${n}<`));
    }
  });

  it("does not add a second h1 to the homepage", () => {
    expect(render([banner(1, { showText: true })])).not.toContain("<h1");
  });

  it("draws no text on top of the picture, but keeps the alt text and the link", () => {
    const html = render([
      banner(1, { showText: true, title: "Instant Coffee", subtitle: "Offer", description: "Some words", buttonText: "Shop now", linkUrl: "/product" }),
    ]);
    expect(html).not.toMatch(/<h[1-6]/);
    expect(html).not.toContain(">Instant Coffee<");
    expect(html).not.toContain("Some words");
    expect(html).not.toContain("Shop now");
    expect(html).not.toContain("bg-gradient-to");
    expect(html).toContain('href="/product"');
    expect(imgs(html)[0]).toContain('alt="Instant Coffee - Offer"');
  });
});
