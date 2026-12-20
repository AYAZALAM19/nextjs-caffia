// The one place that lists the live product slugs. Links, slug-keyed copy and tests all use these,
// so a slug that is renamed in the admin shows up as a failing test instead of a 404 on the site.
// When a product slug changes in the admin: change it here and add the old slug to
// `legacyProductSlugs` (product-redirect.ts).
export const PRODUCT_SLUGS = {
  frenchVanilla: "french-vanilla",
  turkishHazelnut: "turkish-hazelnut",
  originalClassic: "original-classic",
  aggloClassic: "agglo-classic",
  extraStrong: "extra-strong",
  pack: "instant-coffee-combo-pack",
} as const;

export const knownProductSlugs: string[] = Object.values(PRODUCT_SLUGS);

export const productPath = (slug: string) => `/product/${slug}`;
