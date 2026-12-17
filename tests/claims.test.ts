import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/about" }));

const text = (component: ComponentType<any>, props: object = {}) =>
  renderToStaticMarkup(createElement(component, props)).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("homepage", () => {
  it("shows no made-up numbers", async () => {
    for (const path of ["AboutCaffia"]) {
      const out = text((await import(`../src/components/landing/${path}.tsx`)).default);
      expect(out).not.toMatch(/15K|50K|25\+|coffee origins|happy customers|cups served/i);
    }
  });
});

describe("homepage About Caffia image", () => {
  it("shows the Caffia jars photo, in a square frame so the caption is not cropped", async () => {
    const html = renderToStaticMarkup(createElement((await import("@/components/landing/AboutCaffia")).default));
    expect(html).toContain(encodeURIComponent("/assets/images/about_product/caffia-flavours.webp"));
    expect(html).toContain("aspect-square");
    expect(html).toMatch(/alt="[^"]*Caffia[^"]*"/);
  });
});

describe("About page", () => {
  it("makes none of the made-up claims", async () => {
    const out = text((await import("@/app/(static)/about/page")).default);
    expect(out).not.toMatch(/2015|15K|8\+? years|5 locations|store locations|50\+|25\+|coffee origins|neighbourhood coffee shop|our cafe/i);
    expect(out).toContain("Hey, Coffee Fam!");
  });
});
