import { PRODUCT_SLUGS } from "@/lib/product-slugs";

// Short names for headings, breadcrumbs and cards when the stored product name is a long
// marketplace title. The stored name is untouched (orders and the cart still use it).
const displayNames: Record<string, string> = {
  [PRODUCT_SLUGS.pack]: "OG Bundle",
};

export const displayName = (slug: string, name: string) => displayNames[slug.toLowerCase()] ?? name;
