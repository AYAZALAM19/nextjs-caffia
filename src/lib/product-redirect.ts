// Product URLs are lowercase. Returns the lowercase path when a /product URL has capitals
// (so middleware can 301 it), or null when nothing needs to change.
export function lowercaseProductPath(pathname: string): string | null {
  if (pathname !== "/product" && !pathname.startsWith("/product/")) return null;
  const lower = pathname.toLowerCase();
  return lower === pathname ? null : lower;
}
