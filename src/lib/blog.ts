// Static blog until a CMS exists. Each post answers one "how to" search and links to one
// product, so posts and product pages don't compete for the same keywords.
import { PRODUCT_SLUGS as SLUG } from "@/lib/product-slugs";
import { absoluteUrl, site } from "@/lib/site";

export type BlogSection = {
  heading: string;
  paragraphs?: string[];
  ingredients?: string[];
  steps?: string[];
};

export type BlogPost = {
  slug: string;
  title: string;
  /** Meta description, 160 characters or fewer. */
  description: string;
  date: string;
  productSlug: string;
  productName: string;
  /** Link text for the product, using the words people search for. */
  productAnchor: string;
  /** Other products the post talks about, linked next to the main one. */
  alsoProducts?: { slug: string; anchor: string }[];
  intro: string;
  sections: BlogSection[];
  faqs: { q: string; a: string }[];
  /** Cover image under public/, drawn for the blog (SVG), and its alt text. */
  image: string;
  imageAlt: string;
  /** Only where the post has no ingredient list: the quantities its own steps mention. */
  recipeIngredients?: string[];
  /** ISO 8601 duration, only where the post states how long it takes. */
  totalTime?: string;
};

export const posts: BlogPost[] = [
  {
    slug: "how-to-make-cold-coffee-with-instant-coffee",
    totalTime: "PT5M",
    title: "How to Make Cold Coffee with Instant Coffee",
    description:
      "Make thick, frothy cold coffee at home with instant coffee, milk and ice. Easy recipe with exact quantities, with or without a blender.",
    date: "2026-12-05",
    productSlug: SLUG.originalClassic,
    productName: "Original Classic",
    productAnchor: "Caffia Original Classic instant coffee",
    alsoProducts: [
      { slug: SLUG.frenchVanilla, anchor: "French vanilla coffee powder" },
      { slug: SLUG.turkishHazelnut, anchor: "hazelnut coffee powder" },
    ],
    intro:
      "You don't need a coffee machine for a good cold coffee. With instant coffee, cold milk and a few ice cubes, one glass takes about five minutes.",
    sections: [
      {
        heading: "What you need (1 glass)",
        ingredients: [
          "2 teaspoons instant coffee",
          "2 tablespoons warm water",
          "1–2 teaspoons sugar, to taste",
          "200 ml cold milk",
          "4–5 ice cubes",
        ],
      },
      {
        heading: "Method",
        steps: [
          "Mix the coffee and sugar in the warm water until fully dissolved. This stops dry granules floating in cold milk.",
          "Add the coffee mix, cold milk and ice to a blender.",
          "Blend for 30–40 seconds, until the top turns frothy.",
          "Pour into a tall glass and serve straight away.",
        ],
      },
      {
        heading: "No blender?",
        paragraphs: [
          "Put everything in a bottle or shaker with a tight lid and shake hard for about a minute. The froth will be lighter, but the taste is the same.",
        ],
      },
      {
        heading: "Cafe-style thick cold coffee",
        paragraphs: [
          "For the thick, creamy texture you get in a cafe, use less ice and more coffee. Whisk 2 teaspoons of coffee, 2 teaspoons of sugar and 2 tablespoons of warm water for a minute until it turns light and creamy, then blend it with cold milk and a scoop of ice cream or a few ice cubes.",
        ],
      },
      {
        heading: "Flavoured cold coffee: vanilla and hazelnut",
        paragraphs: [
          "Swap the coffee for a flavoured one and keep the method the same. French Vanilla gives a smooth, sweet vanilla cold coffee, and Turkish Hazelnut gives a nutty, chocolatey one. Since flavoured coffee already tastes sweeter, start with less sugar and add more only if you need it.",
        ],
      },
      {
        heading: "Best coffee powder for cold coffee",
        paragraphs: [
          "Pick an instant coffee that dissolves well. This recipe uses Caffia Original Classic, a smooth medium roast instant coffee. Dissolve the powder in a little warm water first, because dry granules can float in cold milk.",
        ],
      },
      {
        heading: "Common mistakes",
        paragraphs: [
          "If the coffee tastes watery, use less ice or freeze some milk into cubes. If it tastes too bitter, add a little more milk rather than a lot more sugar.",
        ],
      },
    ],
    image: "/assets/images/blog/cold-coffee.svg",
    imageAlt: "Illustration of a tall glass of iced cold coffee with ice cubes and a straw",
    faqs: [
      { q: "Can I put coffee powder in cold water?", a: "You can, but instant coffee dissolves slowly in cold liquid and can float as granules. Dissolve it in a little warm water first, then add cold milk or water and ice." },
      { q: "What's the best coffee for cold coffee?", a: "A smooth instant coffee that dissolves easily. This recipe uses Caffia Original Classic, and flavoured coffees like French Vanilla or Turkish Hazelnut also work." },
      { q: "Why is my cold coffee watery?", a: "Usually there is too much ice. Use less ice, or freeze some milk into cubes so the coffee stays creamy as it melts." },
    ],
  },
  {
    slug: "vanilla-latte-at-home-without-machine",
    title: "Vanilla Latte at Home Without a Coffee Machine",
    description:
      "How to make a café-style vanilla latte at home without an espresso machine, using vanilla instant coffee, hot milk and a simple whisk.",
    date: "2026-12-05",
    productSlug: SLUG.frenchVanilla,
    productName: "French Vanilla",
    productAnchor: "Caffia French Vanilla coffee powder",
    intro:
      "A latte is mostly milk with a strong shot of coffee underneath. A small amount of hot water and flavoured instant coffee can stand in for the espresso shot.",
    sections: [
      {
        heading: "What you need (1 mug)",
        ingredients: [
          "2 teaspoons French Vanilla instant coffee",
          "40 ml hot water",
          "180 ml milk",
          "Sugar, to taste",
        ],
      },
      {
        heading: "Method",
        steps: [
          "Dissolve the coffee and sugar in the hot water in your mug. This is your coffee shot.",
          "Heat the milk until it is steaming, without letting it boil.",
          "Froth the milk for 30 seconds with a hand whisk, a battery frother or by pumping the plunger of a French press.",
          "Pour the milk slowly into the coffee, holding the foam back with a spoon, then spoon the foam on top.",
        ],
      },
      {
        heading: "Make it iced",
        paragraphs: [
          "Let the coffee shot cool, pour it over a glass full of ice and top with cold milk. Stir once before drinking.",
        ],
      },
    ],
    image: "/assets/images/blog/vanilla-latte.svg",
    imageAlt: "Illustration of a mug of vanilla latte with a heart in the foam",
    faqs: [
      { q: "Do I need an espresso machine for a latte?", a: "No. Dissolve the coffee in a small amount of hot water to make the coffee shot, then add frothed milk." },
      { q: "How do I froth milk without a machine?", a: "Heat the milk until steaming, then froth it for about 30 seconds with a hand whisk, a battery frother or the plunger of a French press." },
      { q: "Can I make this latte iced?", a: "Yes. Let the coffee shot cool, pour it over a glass of ice and top with cold milk." },
    ],
  },
  {
    slug: "hazelnut-coffee-at-home",
    title: "Hazelnut Coffee at Home: Hot and Iced Recipes",
    description:
      "What hazelnut coffee tastes like and how to make it at home: one hot recipe and one iced recipe using hazelnut instant coffee.",
    date: "2026-12-05",
    productSlug: SLUG.turkishHazelnut,
    productName: "Turkish Hazelnut",
    productAnchor: "Caffia hazelnut instant coffee powder",
    // The hot recipe
    recipeIngredients: ["2 teaspoons hazelnut instant coffee", "Sugar, to taste", "50 ml hot water", "150 ml hot milk"],
    intro:
      "Hazelnut coffee has a nutty, slightly sweet aroma on top of the usual coffee taste. It works well both with milk and over ice.",
    sections: [
      {
        heading: "Hot hazelnut coffee",
        steps: [
          "Add 2 teaspoons of hazelnut instant coffee and sugar to taste to a mug.",
          "Stir in 50 ml of hot water until dissolved.",
          "Top up with 150 ml of hot milk and stir.",
        ],
      },
      {
        heading: "Iced hazelnut coffee",
        steps: [
          "Dissolve 2 teaspoons of coffee and sugar in 2 tablespoons of warm water.",
          "Fill a glass with ice and pour in 180 ml of cold milk.",
          "Pour the coffee over the top and stir.",
        ],
      },
      {
        heading: "Getting the flavour right",
        paragraphs: [
          "Use water that has just stopped boiling rather than water at a rolling boil, which can make coffee taste harsh. If you want the hazelnut to stand out, go easy on the sugar.",
        ],
      },
    ],
    image: "/assets/images/blog/hazelnut-coffee.svg",
    imageAlt: "Illustration of a cup of hazelnut coffee with whole hazelnuts around it",
    faqs: [
      { q: "What does hazelnut coffee taste like?", a: "It has a nutty, slightly sweet aroma on top of the usual coffee taste." },
      { q: "Is hazelnut coffee better hot or iced?", a: "It works well both ways. Try the hot recipe with milk, or the iced one over ice, and see which you like." },
      { q: "How do I make the hazelnut flavour stand out?", a: "Use water that has just stopped boiling and go easy on the sugar." },
    ],
  },
  {
    slug: "how-to-make-strong-coffee-at-home",
    title: "How to Make Strong Coffee at Home",
    description:
      "Get a strong, full-bodied cup at home: the right coffee-to-water ratio, water temperature, and what chicory adds to instant coffee.",
    date: "2026-12-05",
    productSlug: SLUG.extraStrong,
    productName: "Extra Strong",
    productAnchor: "Caffia extra strong coffee powder",
    recipeIngredients: ["2 teaspoons coffee", "Sugar, to taste", "1 tablespoon hot water", "150 ml hot milk"],
    intro:
      "A stronger cup is not just about adding more powder. The blend, the amount of liquid and the water temperature all change how bold the coffee tastes.",
    sections: [
      {
        heading: "Choose a bolder blend",
        paragraphs: [
          "Some instant coffees are blended with chicory, a roasted root that gives a darker colour and a heavier, slightly bitter body. Caffia Extra Strong is a blend of 70% coffee and 30% chicory.",
        ],
      },
      {
        heading: "Strong milk coffee (1 cup)",
        steps: [
          "Add 2 teaspoons of coffee and sugar to taste to a cup.",
          "Add 1 tablespoon of hot water and whisk with a spoon for a minute until it turns lighter and creamy.",
          "Pour in 150 ml of hot milk from a little height to build froth.",
        ],
      },
      {
        heading: "To adjust the strength",
        paragraphs: [
          "Add coffee half a teaspoon at a time, or use a smaller cup so there is less milk. Changing one thing at a time makes it easy to find the taste you like.",
        ],
      },
    ],
    image: "/assets/images/blog/strong-coffee.svg",
    imageAlt: "Illustration of a dark mug of strong coffee with coffee beans and rising steam",
    faqs: [
      { q: "What is chicory in coffee?", a: "Chicory is a roasted root that gives coffee a darker colour and a heavier, slightly bitter body. Caffia Extra Strong is a blend of 70% coffee and 30% chicory." },
      { q: "How do I make my coffee stronger?", a: "Choose a bolder blend, add coffee half a teaspoon at a time, or use a smaller cup so there is less milk." },
      { q: "Does water temperature change the taste?", a: "Yes. Water at a rolling boil can make coffee taste harsh, so use water that has just stopped boiling." },
    ],
  },
];

export const getPost = (slug: string) => posts.find((post) => post.slug === slug);

/** Recipe schema for a post, or null when it has no ingredients and steps. */
export function recipeJsonLd(post: BlogPost) {
  const ingredients = post.recipeIngredients ?? post.sections.find((s) => s.ingredients)?.ingredients;
  const steps = post.sections.find((s) => s.steps)?.steps;
  if (!ingredients || !steps) return null;
  return {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: post.title,
    description: post.description,
    image: absoluteUrl(post.image),
    author: { "@type": "Organization", name: site.name },
    datePublished: post.date,
    ...(post.totalTime ? { totalTime: post.totalTime } : {}),
    recipeIngredient: ingredients,
    recipeInstructions: steps.map((text) => ({ "@type": "HowToStep", text })),
  };
}
