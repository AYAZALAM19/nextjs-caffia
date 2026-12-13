// Tabs of the mobile bottom navigation, and when it is shown.

export type BottomNavItem = {
  label: "Home" | "Shop" | "Cart" | "Account";
  href: string | null; // null = not a page, runs `action` instead
  match: string; // path prefix that makes the tab active
  action?: "login";
};

export function bottomNavItems(authenticated: boolean): BottomNavItem[] {
  return [
    { label: "Home", href: "/", match: "/" },
    { label: "Shop", href: "/product", match: "/product" },
    { label: "Cart", href: "/cart", match: "/cart" },
    authenticated
      ? { label: "Account", href: "/profile", match: "/profile" }
      : { label: "Account", href: null, match: "/profile", action: "login" },
  ];
}

export const isNavActive = (pathname: string, match: string) =>
  match === "/" ? pathname === "/" : pathname === match || pathname.startsWith(`${match}/`);

// Hidden on the payment steps so it never covers the pay button
export const showBottomNav = (pathname: string) => !["/checkout", "/thank-you"].some((p) => pathname.startsWith(p));
