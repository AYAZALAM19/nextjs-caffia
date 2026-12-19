import { PRODUCT_SLUGS as SLUG } from "@/lib/product-slugs";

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
  /** Added after whatever FAQs are shown (admin's or repo's), unless the question is already there. */
  extraFaqs?: ProductFaq[];
  /** Blog post slugs listed as "Related guides", besides the one linked by `recipe`. */
  guides?: string[];
  /** Page heading used until the admin sets one (otherwise the product name is the heading). */
  h1?: string;
  /**
   * Fallbacks for the page sections, used only while the product row in the database has nothing
   * for that field. Whatever the admin saves always wins.
   */
  aboutHtml?: string;
  details?: Record<string, string>;
  /** Short line under the price, instead of the first phrases of the (marketplace style) description. */
  intro?: string;
  /** "name" in the Product JSON-LD, when the stored product name is too long. */
  schemaName?: string;
  /** One line under "How to make": a lead-in sentence and a link to the matching recipe post. */
  recipe?: { lead: string; label: string; href: string };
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
  guides: [
    "hazelnut-coffee-at-home",
    "vanilla-latte-at-home-without-machine",
    "how-to-make-cold-coffee-with-instant-coffee",
  ],
  schemaName: "Caffia OG Bundle Instant Coffee Combo Pack (3 x 50g)",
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
  [SLUG.frenchVanilla]: {
    title: "French Vanilla Instant Coffee",
    description:
      "Smooth French Vanilla instant coffee. Make cafe-style hot or cold vanilla coffee at home in seconds. 50g and 100g.",
    faq: [
      { q: "What is the difference between French vanilla and vanilla coffee?", a: TODO },
      { q: "Does it contain sugar?", a: TODO },
      { q: "Can I make cold coffee with it?", a: TODO },
      { q: "How many cups per 100g?", a: TODO },
    ],
    recipe: { lead: "Want a cafe-style cup? Try our", label: "vanilla latte recipe", href: "/blog/vanilla-latte-at-home-without-machine" },
    intro: "Vanilla coffee powder for hot cups and French vanilla cold coffee. Freeze dried, medium roast.",
    extraFaqs: [
      {
        q: "How do I make French vanilla cold coffee?",
        a: "Dissolve 1 teaspoon in 1 tablespoon of warm water. Fill a glass with ice, pour in 120 ml of chilled milk and then the coffee. Add sugar to taste and stir, or blend for 30 seconds to make it frothy.",
      },
    ],
    guides: ["how-to-make-cold-coffee-with-instant-coffee"],
  },
  [SLUG.turkishHazelnut]: {
    title: "Hazelnut Instant Coffee Powder (Turkish Hazelnut)",
    description:
      "Hazelnut instant coffee with a nutty, rich flavour and a smooth medium roast. Freeze dried, good hot or cold. 50g and 100g jars.",
    h1: "Hazelnut Instant Coffee Powder (Turkish Hazelnut)",
    intro: "Hazelnut coffee powder, freeze dried with a medium roast. Nutty and rich, hot or cold.",
    guides: ["how-to-make-cold-coffee-with-instant-coffee"],
    // Used while the admin has not filled in the page content for this product (the row had none
    // when the slug changed). Anything the admin saves replaces it.
    aboutHtml:
      "<p>Caffia Turkish Hazelnut is a freeze dried instant coffee with a nutty hazelnut flavour. The medium roast keeps the cup smooth, so the hazelnut comes through with milk or over ice. You do not need a syrup or a coffee machine: the hazelnut coffee powder dissolves straight into your cup.</p>" +
      "<ul><li>Flavour: nutty and rich</li><li>Roast: medium</li><li>Type: freeze dried granules that dissolve easily</li><li>Two sizes: 50g makes up to 25 cups, 100g up to 50 cups</li></ul>",
    details: {
      type: "Freeze dried",
      roast: "Medium",
      cupsPerPack: "Up to 25 cups (50g), up to 50 cups (100g)",
    },
    howToMake: [
      {
        title: "Hot coffee",
        steps: [
          "Add 1 teaspoon to a cup.",
          "Stir in 1 tablespoon of hot water until dissolved.",
          "Pour in 120 ml of hot milk or hot water. Add sugar to taste.",
        ],
      },
      {
        title: "Cold coffee",
        steps: [
          "Dissolve 1 teaspoon in 1 tablespoon of warm water.",
          "Fill a glass with ice and add 120 ml of chilled milk.",
          "Pour in the coffee and stir.",
        ],
      },
    ],
    faq: [
      {
        q: "What does hazelnut coffee taste like?",
        a: "It has a nutty, slightly sweet aroma on top of the usual coffee taste.",
      },
      {
        q: "Is this the same as Turkish coffee?",
        a: "No. Turkish coffee is finely ground coffee simmered in a pot. This is a hazelnut flavoured instant coffee that dissolves in hot water or milk.",
      },
      {
        q: "Can I use it for cold coffee?",
        a: "Yes. Dissolve it in a little warm water first, then add ice and chilled milk.",
      },
      {
        q: "How many cups does one jar make?",
        a: "Up to 25 cups from 50g and up to 50 cups from 100g, using about 2g per cup.",
      },
    ],
    recipe: { lead: "Want more ideas? Try our", label: "hazelnut coffee recipes", href: "/blog/hazelnut-coffee-at-home" },
  },
  [SLUG.originalClassic]: {
    title: "Classic Instant Coffee Powder for Hot & Cold Coffee",
    description:
      "Caffia Original Classic: smooth medium roast instant coffee powder for black coffee, cappuccino-style drinks and thick cold coffee. 50g and 100g.",
    faq: [
      { q: "Is this good for cold coffee?", a: TODO },
      { q: "Can I make black coffee with it?", a: TODO },
      { q: "How much powder per cup?", a: TODO },
    ],
    intro: "Original, classic instant coffee · Freeze dried · Medium roast · No chicory",
    recipe: { lead: "Want it iced? Try our", label: "cold coffee recipe", href: "/blog/how-to-make-cold-coffee-with-instant-coffee" },
  },
  [SLUG.aggloClassic]: {
    title: "Agglo Classic Instant Coffee",
    description:
      "Caffia Agglo Classic instant coffee, medium roast. Dissolves fast for a smooth daily cup. 50g and 100g.",
    faq: [
      { q: "What is agglomerated coffee?", a: TODO },
      { q: "Agglomerated vs freeze dried, which is better?", a: TODO },
      { q: "Is it 100% Arabica?", a: TODO },
    ],
  },
  [SLUG.extraStrong]: {
    title: "Extra Strong Instant Coffee with Chicory",
    description:
      "Caffia Extra Strong: our boldest instant coffee, a South Indian style blend of 70% coffee and 30% chicory for a strong, full-bodied cup. 50g and 100g.",
    faq: [
      { q: "What is chicory and why is it added?", a: TODO },
      { q: "Is it like South Indian filter coffee?", a: TODO },
      { q: "How strong is it compared to Original Classic?", a: TODO },
    ],
    recipe: { lead: "Want tips for a stronger cup? Read how to", label: "make strong coffee at home", href: "/blog/how-to-make-strong-coffee-at-home" },
    intro: "Extra strong coffee powder: a strong instant coffee with 70% coffee and 30% chicory for a bold, full-bodied cup.",
    extraFaqs: [
      {
        q: "Is Caffia Extra Strong stronger than regular instant coffee?",
        a: "It tastes stronger. The 30% chicory gives a darker cup, a heavier body and a bolder, slightly bitter flavour than plain instant coffee. It does not mean more caffeine: chicory has none, so the caffeine comes only from the 70% coffee.",
      },
      {
        q: "What is the coffee to chicory ratio in Caffia Extra Strong?",
        a: "70:30. It is 70% coffee and 30% chicory.",
      },
    ],
  },
  // The combo pack's live slug. Its older slugs redirect here (legacyProductSlugs).
  [SLUG.pack]: comboContent,
};

export const getProductContent = (slug: string): ProductContent | undefined => productContent[slug];
