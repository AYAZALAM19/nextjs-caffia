import { SHIPPING_FEE } from "./shipping";

// Single source of truth for brand + SEO facts. Keep these identical everywhere
// (site, Google Business Profile, marketplaces, socials) — search and AI engines
// trust a brand more when its facts don't contradict each other.
export const site = {
  name: "Caffia",
  // Other names people search for — used as Organization/WebSite alternateName
  alternateName: ["Caffia Coffee", "CAFFIA", "Cafia", "Coffia", "Kaffia"],
  url: "https://caffia.in",
  title: "Caffia Coffee | Premium Instant Coffee Online in India",
  description:
    "Premium instant coffee from Caffia in French Vanilla, Turkish Hazelnut, Original Classic and Extra Strong. Hot or cold, ready in seconds. Shop now.",
  ogImage: "/assets/images/home-banner/Home_Banner_1.jpg",
  // Contact details as supplied by the client. Change them here only.
  legalName: "Caffia Foods Corporation Pvt. Ltd.",
  phone: "+91-99875-93874",
  phoneDisplay: "+91 99875 93874",
  phoneHref: "tel:+919987593874",
  whatsappHref: "https://wa.me/919987593874?text=Hello%20Caffia",
  email: "hellocaffia@gmail.com",
  // TODO: client to confirm this is the address on the Google Business Profile
  address: {
    streetAddress: "B/701, Sahara Sangam, beside SRK Hospital, Relief Road, Oshiwara, Jogeshwari West",
    addressLocality: "Mumbai",
    addressRegion: "Maharashtra",
    postalCode: "400102",
    addressCountry: "IN",
  },
  // TODO: fill real hours, e.g. { dayOfWeek: ["Monday", "Tuesday"], opens: "10:00", closes: "18:00" }.
  // Empty = not published in the schema.
  openingHours: [] as { dayOfWeek: string[]; opens: string; closes: string }[],
  // Official profiles: shown in the footer and used as Organization.sameAs.
  // Leave a platform empty until the real profile exists — it's hidden automatically.
  social: {
    instagram: "https://www.instagram.com/caffia_coffee/",
    facebook: "",
    youtube: "",
    twitter: "",
    // TODO: Amazon brand store URL, if there is one
    amazon: "",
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

// Flat shipping charge across India. Used as shippingDetails in Offer schema.
export const standardShippingDetails = {
  "@type": "OfferShippingDetails",
  shippingRate: { "@type": "MonetaryAmount", value: SHIPPING_FEE, currency: "INR" },
  shippingDestination: { "@type": "DefinedRegion", addressCountry: "IN" },
  // Confirmed by the client: orders before 2 pm IST, next-day dispatch, then 3-7 working days
  deliveryTime: {
    "@type": "ShippingDeliveryTime",
    cutoffTime: "14:00:00+05:30",
    businessDays: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map((d) => `https://schema.org/${d}`),
    },
    handlingTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 1, unitCode: "DAY" },
    transitTime: { "@type": "QuantitativeValue", minValue: 3, maxValue: 7, unitCode: "DAY" },
  },
} as const;
