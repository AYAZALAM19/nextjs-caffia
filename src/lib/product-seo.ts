// Hand-written SEO copy and on-page content per product, keyed by the exact backend slug.
// The backend descriptions are marketplace-style "A | B | C" lists and some products share
// them word for word (50g and 100g are separate products), so titles/descriptions live here
// to keep every page unique. Products not listed fall back to generated values.

export interface ProductFaq {
  q: string;
  a: string;
}

export interface ProductContent {
  /** Page <title> without the " | Caffia" suffix. Keep under ~51 chars. */
  title: string;
  /** Meta description, 120–160 chars. */
  description: string;
  /** Optional long-form section rendered under the product details. */
  taste?: string;
  howToMake?: { title: string; steps: string[] }[];
  ingredients?: string[];
  faq?: ProductFaq[];
}

export const productContent: Record<string, ProductContent> = {
  "french-vanilla": {
    title: "French Vanilla Instant Coffee 100g Jar",
    description:
      "Caffia French Vanilla freeze-dried instant coffee, 100% Arabica, 100g jar. Smooth medium roast with vanilla notes for cafe-style hot or cold coffee at home.",
    // TODO: taste, howToMake, ingredients, faq — waiting for product details from the team
  },
  "French-vanilla": {
    title: "French Vanilla Instant Coffee 50g Pack",
    description:
      "Try Caffia French Vanilla in a 50g pack: freeze-dried 100% Arabica instant coffee with a smooth vanilla finish. Ready in seconds, hot or iced.",
  },
  "turkish-hazelnut": {
    title: "Turkish Hazelnut Instant Coffee 50g Pack",
    description:
      "Caffia Turkish Hazelnut instant coffee, 50g. Freeze-dried 100% Arabica with a nutty hazelnut aroma. Make cafe-style hot or cold coffee at home in seconds.",
  },
  "Turkish-Hazelnut": {
    title: "Turkish Hazelnut Instant Coffee 100g Jar",
    description:
      "Caffia Turkish Hazelnut 100g jar: freeze-dried 100% Arabica instant coffee, smooth medium roast with rich hazelnut flavour. For hot coffee, cold coffee and lattes.",
  },
  "original-classic": {
    title: "Original Classic Instant Coffee 100g Jar",
    description:
      "Caffia Original Classic instant coffee in a 100g jar that makes about 50 cups. Smooth medium roast for hot coffee, cold coffee, cappuccino and latte.",
  },
  "Original-Classic": {
    title: "Original Classic Instant Coffee 50g Pack",
    description:
      "Caffia Original Classic 50g: 100% Arabica instant coffee powder with a rich, smooth taste. Make black coffee, cappuccino or latte at home in seconds.",
  },
  "agglo-classic": {
    title: "Agglo Classic Arabica Instant Coffee",
    description:
      "Caffia Agglo Classic: premium Arabica blend, 100% pure instant coffee. Medium roast, no added flavours, smooth and rich for hot or cold coffee. 50g & 100g.",
  },
  "extra-strong": {
    title: "Extra Strong Instant Coffee with Chicory",
    description:
      "Caffia Extra Strong instant coffee: a bold South blend of 70% coffee and 30% chicory. Our strongest cup, in 50g and 100g packs.",
  },
  "og-bundle-turkish-hazelnut-50gms-french-vanilla-50gms-original-classic-50-gms": {
    title: "Instant Coffee Combo: 3 Flavours x 50g",
    description:
      "Caffia combo pack of 3: Original Classic, Turkish Hazelnut and French Vanilla, 50g each (about 75 cups). 100% Arabica instant coffee, hot or cold.",
  },
};

export const getProductContent = (slug: string): ProductContent | undefined => productContent[slug];
