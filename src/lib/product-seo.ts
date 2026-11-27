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
  // 50g and 100g live on one page per flavour (variants). Mixed-case legacy slugs 301 here.
  "french-vanilla": {
    title: "French Vanilla Instant Coffee – 100% Arabica",
    description:
      "Smooth French Vanilla instant coffee made from 100% Arabica, freeze dried. Make cafe-style hot or cold coffee at home in seconds. 50g and 100g.",
    // TODO: taste, howToMake, ingredients, faq — waiting for product details from the team
  },
  "turkish-hazelnut": {
    title: "Turkish Hazelnut Instant Coffee – 100% Arabica",
    description:
      "Turkish Hazelnut instant coffee from Caffia: freeze-dried 100% Arabica with a nutty hazelnut aroma. Hot or cold coffee in seconds. 50g and 100g.",
  },
  "original-classic": {
    title: "Original Classic Instant Coffee – Medium Roast",
    description:
      "Caffia Original Classic: smooth medium roast instant coffee for black coffee, cold coffee, cappuccino and latte at home. Available in 50g and 100g.",
  },
  "agglo-classic": {
    title: "Agglo Classic Arabica Instant Coffee",
    description:
      "Caffia Agglo Classic: premium Arabica blend, 100% pure coffee. Medium roast with no added flavours, smooth and rich hot or cold. 50g and 100g.",
  },
  "extra-strong": {
    title: "Extra Strong Instant Coffee with Chicory",
    description:
      "Caffia Extra Strong: our boldest instant coffee, a South blend of 70% coffee and 30% chicory for a strong, full-bodied cup. 50g and 100g packs.",
  },
  "instant-coffee-combo-pack-of-3": {
    title: "Instant Coffee Combo – Pack of 3 Flavours (50g)",
    description:
      "Caffia combo of 3: Original Classic, Turkish Hazelnut and French Vanilla, 50g each (about 75 cups). Try every flavour, hot or cold. Great for gifting.",
  },
};

export const getProductContent = (slug: string): ProductContent | undefined => productContent[slug];
