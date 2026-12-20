import { PRODUCT_SLUGS } from "@/lib/product-slugs";

// Product URLs are lowercase. Returns the lowercase path when a /product URL has capitals
// (so middleware can 301 it), or null when nothing needs to change.
export function lowercaseProductPath(pathname: string): string | null {
  if (pathname !== "/product" && !pathname.startsWith("/product/")) return null;
  const lower = pathname.toLowerCase();
  return lower === pathname ? null : lower;
}

// Old product URL -> the live product, in ONE hop (a target must never be a key here).
// The product page only follows an entry once the backend answers 404 for the old slug, so
// renaming the slug in the admin and deploying this can happen in either order: the old URL keeps
// working until the rename, then redirects. (A plain next.config redirect would break the page
// while the backend still serves the old slug.)
export const legacyProductSlugs: Record<string, string> = {
  // The slug lost its hyphen at some point; the hyphenated URL is the one Google and the site link to
  turkishhazelnut: PRODUCT_SLUGS.turkishHazelnut,
  // Combo pack: every earlier slug points at the live one, so there is never a second hop
  pack: PRODUCT_SLUGS.pack,
  "og-bundle-coffee-combo": PRODUCT_SLUGS.pack,
  "og-bundle-turkish-hazelnut-50gms-french-vanilla-50gms-original-classic-50-gms": PRODUCT_SLUGS.pack,
  "instant-coffee-combo-pack-of-3": PRODUCT_SLUGS.pack,
};

// Own keys only, so a slug like "constructor" is never mistaken for a redirect
export const legacyProductTarget = (slug: string): string | undefined =>
  Object.hasOwn(legacyProductSlugs, slug) ? legacyProductSlugs[slug] : undefined;
