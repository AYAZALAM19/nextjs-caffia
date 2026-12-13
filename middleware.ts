import { NextResponse, type NextRequest } from "next/server";
import { withAuth } from "next-auth/middleware";
import { lowercaseProductPath } from "@/lib/product-redirect";

const requireLogin = withAuth({
  pages: {
    signIn: "/login",
  },
});

export default function middleware(req: NextRequest, event: any) {
  // /product/French-Vanilla -> /product/french-vanilla (301), so Google sees one URL per product
  const lower = lowercaseProductPath(req.nextUrl.pathname);
  if (lower) {
    const url = req.nextUrl.clone();
    url.pathname = lower;
    return NextResponse.redirect(url, 301);
  }
  if (req.nextUrl.pathname.startsWith("/product")) return NextResponse.next();
  return (requireLogin as any)(req, event);
}

export const config = {
  matcher: ["/product/:path*", "/profile/:path*", "/checkout", "/thank-you"],
};
