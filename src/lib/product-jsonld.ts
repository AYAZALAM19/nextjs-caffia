// schema.org data for a product page. Kept out of the page file so it can be unit tested.
import type { ProductDetailsResponse } from "@/lib/types/product";
import { absoluteUrl, merchantReturnPolicy, site, standardShippingDetails } from "@/lib/site";
import { getProductContent } from "@/lib/product-seo";
import { displayName } from "@/lib/product-names";
import type { ReviewSummary } from "@/lib/reviews";

// One URL per product: canonical is always the lowercase slug
export const canonicalSlug = (slug: string) => slug.toLowerCase();

// Plain-text, length-limited description for meta tags
export function summarize(text: string | undefined, max = 160) {
  const clean = (text ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
}

// Short intro under the product title. Backend descriptions are "A | B | C" lists, so keep whole
// phrases that fit in about two lines instead of cutting the text mid-word.
export function introText(text: string | undefined, max = 120) {
  const parts = (text ?? "").replace(/<[^>]*>/g, " ").split("|").map((p) => p.replace(/\s+/g, " ").trim()).filter(Boolean);
  let out = "";
  for (const part of parts) {
    const next = out ? `${out} · ${part}` : part;
    if (next.length > max) break;
    out = next;
  }
  if (out) return out;
  const first = parts[0] ?? "";
  if (first.length <= max) return first;
  return `${first.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

// The "100% Arabica" claim may only appear on products flagged is100Arabica. Anything else
// that carries it (e.g. a mistyped SEO title in the admin) falls back to the safe text.
export function safeSeoText(value: string | null | undefined, fallback: string, is100Arabica?: boolean | null) {
  if (!value?.trim()) return fallback;
  if (!is100Arabica && /100\s*%\s*arabica/i.test(value)) return fallback;
  return value;
}

// Only real, approved reviews. With none, the schema says nothing about ratings.
function reviewSchema(reviews?: ReviewSummary) {
  if (!reviews?.count) return {};
  const scale = { bestRating: 5, worstRating: 1 };
  return {
    aggregateRating: { "@type": "AggregateRating", ratingValue: reviews.average.toFixed(1), reviewCount: reviews.count, ...scale },
    review: reviews.data.map((r) => ({
      "@type": "Review",
      author: { "@type": "Person", name: r.name },
      datePublished: r.createdAt.slice(0, 10),
      reviewBody: r.text,
      reviewRating: { "@type": "Rating", ratingValue: r.rating, ...scale },
    })),
  };
}

export function productJsonLd(product: ProductDetailsResponse, slug: string, reviews?: ReviewSummary) {
  const url = absoluteUrl(`/product/${canonicalSlug(slug)}`);
  const variants = product.variants.filter((v) => v.isActive);
  const images = [...new Set([product.imageUrl, ...(product.images ?? [])].filter(Boolean))];

  return [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: getProductContent(slug)?.schemaName ?? product.name,
      description: safeSeoText(product.seoDescription, getProductContent(slug)?.description || summarize(product.description, 5000), product.is100Arabica) || undefined,
      image: images,
      url,
      category: product.category,
      brand: { "@type": "Brand", name: site.name },
      // The first pack size identifies the product; each Offer carries its own sku too
      ...(variants[0]?.sku ? { sku: variants[0].sku } : {}),
      ...reviewSchema(reviews),
      // One Offer per pack size so engines see every price/weight combination
      offers: variants.map((v) => ({
        "@type": "Offer",
        ...(v.sku ? { sku: v.sku } : {}),
        name: `${product.name} ${v.weightGrams}g`,
        price: Number(v.price).toFixed(2),
        priceCurrency: "INR",
        availability: v.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        itemCondition: "https://schema.org/NewCondition",
        url,
        seller: { "@id": `${site.url}/#organization` },
        hasMerchantReturnPolicy: merchantReturnPolicy,
        shippingDetails: standardShippingDetails,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "Shop", item: absoluteUrl("/product") },
        { "@type": "ListItem", position: 3, name: displayName(slug, product.name), item: url },
      ],
    },
  ];
}
