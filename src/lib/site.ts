// Single source of truth for brand + SEO facts. Keep these identical everywhere
// (site, Google Business Profile, marketplaces, socials) — search and AI engines
// trust a brand more when its facts don't contradict each other.
export const site = {
  name: "Caffia",
  // Other names people search for — used as Organization/WebSite alternateName
  alternateName: ["Caffia Coffee", "CAFFIA"],
  url: "https://caffia.in",
  title: "Caffia Coffee | Premium Instant Coffee Online in India",
  description:
    "Caffia Coffee: premium instant coffee in French Vanilla, Turkish Hazelnut, Original Classic & Extra Strong. Cafe-style coffee in seconds.",
  ogImage: "/assets/images/home-banner/Home_Banner_1.jpg",
  phone: "+91-99875-45874",
  email: "salescaffia.co@gmail.com",
  address: {
    streetAddress: "MG Road",
    addressLocality: "Pune",
    addressRegion: "Maharashtra",
    addressCountry: "IN",
  },
  // Official profiles: shown in the footer and used as Organization.sameAs.
  // Leave a platform empty until the real profile exists — it's hidden automatically.
  social: {
    instagram: "https://www.instagram.com/caffia_coffee/",
    facebook: "",
    youtube: "",
    twitter: "",
  },
} as const;

export const absoluteUrl = (path = "/") => new URL(path, site.url).toString();

// Food products are non-returnable (damaged/incorrect items get a discount code, not a return).
// Full text: /returns-policy. Used as hasMerchantReturnPolicy in Organization and Offer schema.
export const merchantReturnPolicy = {
  "@type": "MerchantReturnPolicy",
  applicableCountry: "IN",
  returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
  merchantReturnLink: absoluteUrl("/returns-policy"),
} as const;

// Standard Delivery is free across India (see ShippingOptions and the cart summary).
// Used as shippingDetails in Offer schema — update both if shipping starts being charged.
export const standardShippingDetails = {
  "@type": "OfferShippingDetails",
  shippingRate: { "@type": "MonetaryAmount", value: 0, currency: "INR" },
  shippingDestination: { "@type": "DefinedRegion", addressCountry: "IN" },
} as const;
