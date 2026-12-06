// Static blog until a CMS exists. Each post answers one "how to" search and links to one
// product, so posts and product pages don't compete for the same keywords.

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
  intro: string;
  sections: BlogSection[];
};

export const posts: BlogPost[] = [
  {
    slug: "how-to-make-cold-coffee-with-instant-coffee",
    title: "How to Make Cold Coffee with Instant Coffee",
    description:
      "Make thick, frothy cold coffee at home with instant coffee, milk and ice. Easy recipe with exact quantities, with or without a blender.",
    date: "2026-12-05",
    productSlug: "original-classic",
    productName: "Original Classic",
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
        heading: "Common mistakes",
        paragraphs: [
          "If the coffee tastes watery, use less ice or freeze some milk into cubes. If it tastes too bitter, add a little more milk rather than a lot more sugar.",
        ],
      },
    ],
  },
  {
    slug: "vanilla-latte-at-home-without-machine",
    title: "Vanilla Latte at Home Without a Coffee Machine",
    description:
      "How to make a café-style vanilla latte at home without an espresso machine, using vanilla instant coffee, hot milk and a simple whisk.",
    date: "2026-12-05",
    productSlug: "french-vanilla",
    productName: "French Vanilla",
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
  },
  {
    slug: "hazelnut-coffee-at-home",
    title: "Hazelnut Coffee at Home: Hot and Iced Recipes",
    description:
      "What hazelnut coffee tastes like and how to make it at home: one hot recipe and one iced recipe using hazelnut instant coffee.",
    date: "2026-12-05",
    productSlug: "turkish-hazelnut",
    productName: "Turkish Hazelnut",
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
  },
  {
    slug: "how-to-make-strong-coffee-at-home",
    title: "How to Make Strong Coffee at Home",
    description:
      "Get a strong, full-bodied cup at home: the right coffee-to-water ratio, water temperature, and what chicory adds to instant coffee.",
    date: "2026-12-05",
    productSlug: "extra-strong",
    productName: "Extra Strong",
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
  },
];

export const getPost = (slug: string) => posts.find((post) => post.slug === slug);
