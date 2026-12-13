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
  /** Page heading used until the admin sets one (otherwise the product name is the heading). */
  h1?: string;
}

// SEO titles/descriptions below are the SAFE fallbacks, used until the backend sends seoTitle /
// seoDescription. They make no "100% Arabica" or freeze-dried / agglomerated claim.
// TODO(client): confirm Arabica and freeze-dried / agglomerated per product, then set seo_title,
// seo_description and is_100_arabica in the admin. Intended wording once confirmed:
//   french-vanilla    "French Vanilla Instant Coffee – 100% Arabica | Caffia" (+ "100% Arabica and freeze dried")
//   turkish-hazelnut  "freeze-dried 100% Arabica with a nutty, chocolatey hazelnut flavour"
//   agglo-classic     "Agglomerated Arabica Instant Coffee – Agglo Classic | Caffia" ("agglomerated 100% Arabica")
// Extra Strong is 70% coffee + 30% chicory and must NEVER say 100% Arabica.
//
// FAQ answers are TODO until the client confirms them. Questions with an empty answer are not
// rendered (and not put in the JSON-LD) by <Faq>.
const TODO = "";

const comboContent: ProductContent = {
  title: "Instant Coffee Combo Pack of 3 Flavours (150g)",
  description:
    "Try three Caffia instant coffees in one combo: Turkish Hazelnut, French Vanilla and Original Classic, 50g each. A great coffee gift box.",
  faq: [
    { q: "Which flavours are included?", a: "Turkish Hazelnut, French Vanilla and Original Classic, 50g of each." },
    { q: "Can I send it as a gift?", a: TODO },
    { q: "How long does each 50g pack last?", a: TODO },
  ],
};

export const productContent: Record<string, ProductContent> = {
  // 50g and 100g live on one page per flavour (variants). Mixed-case legacy slugs 301 here.
  "french-vanilla": {
    title: "French Vanilla Instant Coffee",
    description:
      "Smooth French Vanilla instant coffee. Make cafe-style hot or cold vanilla coffee at home in seconds. 50g and 100g.",
    faq: [
      { q: "What is the difference between French vanilla and vanilla coffee?", a: TODO },
      { q: "Does it contain sugar?", a: TODO },
      { q: "Can I make cold coffee with it?", a: TODO },
      { q: "How many cups per 100g?", a: TODO },
    ],
  },
  "turkish-hazelnut": {
    title: "Hazelnut Coffee Powder – Turkish Hazelnut Instant Coffee",
    description:
      "Hazelnut coffee powder with a nutty, chocolatey hazelnut flavour. Make hot or iced hazelnut coffee in seconds. 50g and 100g.",
    h1: "Hazelnut Instant Coffee (Turkish Hazelnut)",
    faq: [
      { q: "What does hazelnut coffee have in it?", a: TODO },
      { q: "Does it contain real hazelnuts or nut allergens?", a: TODO },
      { q: "Is it sweet?", a: TODO },
      { q: "Hot or cold, which is better?", a: TODO },
    ],
  },
  "original-classic": {
    title: "Classic Instant Coffee Powder for Hot & Cold Coffee",
    description:
      "Caffia Original Classic: smooth medium roast instant coffee powder for black coffee, cappuccino-style drinks and thick cold coffee. 50g and 100g.",
    faq: [
      { q: "Is this good for cold coffee?", a: TODO },
      { q: "Can I make black coffee with it?", a: TODO },
      { q: "How much powder per cup?", a: TODO },
    ],
  },
  "agglo-classic": {
    title: "Agglo Classic Instant Coffee",
    description:
      "Caffia Agglo Classic instant coffee, medium roast. Dissolves fast for a smooth daily cup. 50g and 100g.",
    faq: [
      { q: "What is agglomerated coffee?", a: TODO },
      { q: "Agglomerated vs freeze dried, which is better?", a: TODO },
      { q: "Is it 100% Arabica?", a: TODO },
    ],
  },
  "extra-strong": {
    title: "Extra Strong Instant Coffee with Chicory",
    description:
      "Caffia Extra Strong: our boldest instant coffee, a South Indian style blend of 70% coffee and 30% chicory for a strong, full-bodied cup. 50g and 100g.",
    faq: [
      { q: "What is chicory and why is it added?", a: TODO },
      { q: "Is it like South Indian filter coffee?", a: TODO },
      { q: "How strong is it compared to Original Classic?", a: TODO },
    ],
  },
  "og-bundle-coffee-combo": comboContent,
  // Same product under the slug used before the rename; kept so the fallback still applies
  "og-bundle-turkish-hazelnut-50gms-french-vanilla-50gms-original-classic-50-gms": comboContent,
};

export const getProductContent = (slug: string): ProductContent | undefined => productContent[slug];
