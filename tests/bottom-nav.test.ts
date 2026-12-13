import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { bottomNavItems, isNavActive, showBottomNav } from "@/lib/bottom-nav";

describe("bottom navigation items", () => {
  it("has Home, Shop, Cart and Account in that order", () => {
    expect(bottomNavItems(true).map((i) => i.label)).toEqual(["Home", "Shop", "Cart", "Account"]);
  });

  it("Account goes to the profile when logged in, and opens login when not", () => {
    const logged = bottomNavItems(true).find((i) => i.label === "Account")!;
    const guest = bottomNavItems(false).find((i) => i.label === "Account")!;
    expect(logged).toMatchObject({ href: "/profile" });
    expect(guest.href).toBeNull();
    expect(guest.action).toBe("login");
  });

  it("marks the right item active, and Home only on the home page", () => {
    expect(isNavActive("/", "/")).toBe(true);
    expect(isNavActive("/product/french-vanilla", "/")).toBe(false);
    expect(isNavActive("/product/french-vanilla", "/product")).toBe(true);
    expect(isNavActive("/cart", "/cart")).toBe(true);
    expect(isNavActive("/profile/orders", "/profile")).toBe(true);
  });

  it("is hidden where it would cover a payment step", () => {
    expect(showBottomNav("/")).toBe(true);
    expect(showBottomNav("/product")).toBe(true);
    expect(showBottomNav("/checkout")).toBe(false);
    expect(showBottomNav("/thank-you")).toBe(false);
  });
});

describe("mobile layout wiring", () => {
  const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

  it("the layout mounts the bottom nav and keeps content clear of it", () => {
    const layout = read("src/app/layout.tsx");
    expect(layout).toContain("BottomNav");
    expect(layout).toMatch(/h-16 md:hidden/); // spacer under the footer
  });

  it("the login drawer slides up from the bottom on phones and from the side on desktop", () => {
    const host = read("src/components/auth/LoginDrawerHost.tsx");
    expect(host).toMatch(/direction=\{isMobile \? "bottom" : "right"\}/);
  });
});
