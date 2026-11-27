import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { ChevronRight } from 'lucide-react'
import ProductDetail from "@/components/ProductDetails";
import Breadcrumb from "@/components/layout/Breadcrumb";
import { BrewingGuide } from "@/components/landing/BrewingGuide";
import JsonLd from "@/components/seo/JsonLd";
import { ProductDetailsResponse } from "@/lib/types/product";
import { absoluteUrl, merchantReturnPolicy, site } from "@/lib/site";
import { getProductContent } from "@/lib/product-seo";
import ProductContent from "@/components/ProductContent";
import CoffeeCard from "@/components/CoffeeCard";
import { getProducts } from "@/lib/api/products";

interface ProductsPageProps {
  params: Promise<{ slug: string }>
};

// Old product URLs. Only redirected once the old product is gone/inactive in the backend,
// so deploying this before or after the admin cleanup is safe either way.
const legacySlugs: Record<string, string> = {
  "og-bundle-turkish-hazelnut-50gms-french-vanilla-50gms-original-classic-50-gms": "instant-coffee-combo-pack-of-3",
};

// One URL per product: canonical is always the lowercase slug
const canonicalSlug = (slug: string) => slug.toLowerCase();

// Called by both generateMetadata and the page; Next memoizes the identical fetch per request
export async function getProduct(slug: string): Promise<ProductDetailsResponse> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/products/${slug}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
    cache: 'no-store'
  });
  if (!res.ok) {
    // e.g. /product/French-vanilla after its 50g variant was merged into french-vanilla
    if (res.status === 404 && legacySlugs[slug]) permanentRedirect(`/product/${legacySlugs[slug]}`);
    if (res.status === 404 && slug !== canonicalSlug(slug)) permanentRedirect(`/product/${canonicalSlug(slug)}`);
    notFound();
  }
  return res.json();
}

// Plain-text, length-limited description for meta tags
function summarize(text: string | undefined, max = 160) {
  const clean = (text ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
}

export async function generateMetadata({ params }: ProductsPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  const prices = product.variants.filter((v) => v.isActive).map((v) => Number(v.price));
  const fromPrice = prices.length ? Math.min(...prices) : null;

  const content = getProductContent(slug);
  // Pack sizes make otherwise-identical 50g / 100g product pages distinguishable
  const weights = [...new Set(product.variants.filter((v) => v.isActive).map((v) => `${v.weightGrams}g`))].join(" & ");

  const description =
    content?.description ||
    summarize(product.description) ||
    `Buy ${product.name} by Caffia online${fromPrice ? ` from ₹${fromPrice}` : ""}. Delivered across India.`;
  const image = product.images?.[0] || product.imageUrl;
  const title =
    content?.title ||
    [product.name, /coffee/i.test(product.name) ? "" : "Instant Coffee", weights].filter(Boolean).join(" ");

  return {
    title,
    description,
    alternates: { canonical: `/product/${canonicalSlug(slug)}` },
    openGraph: {
      type: "website",
      url: `/product/${canonicalSlug(slug)}`,
      title: `${title} | ${site.name}`,
      description,
      images: image ? [{ url: image, alt: product.name }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${site.name}`,
      description,
      images: image ? [image] : undefined,
    },
  };
}

function productJsonLd(product: ProductDetailsResponse, slug: string) {
  const url = absoluteUrl(`/product/${canonicalSlug(slug)}`);
  const variants = product.variants.filter((v) => v.isActive);
  const images = [...new Set([product.imageUrl, ...(product.images ?? [])].filter(Boolean))];

  const faq = getProductContent(slug)?.faq;

  return [
    ...(faq?.length
      ? [
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faq.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          },
        ]
      : []),
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description: getProductContent(slug)?.description || summarize(product.description, 5000) || undefined,
      image: images,
      url,
      category: product.category,
      brand: { "@type": "Brand", name: site.name },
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
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "Shop", item: absoluteUrl("/product") },
        { "@type": "ListItem", position: 3, name: product.name, item: url },
      ],
    },
  ];
}

export default async function ProductsPage({ params }: ProductsPageProps) {
  const { slug } = await params;
  const [productData, { data: allProducts }] = await Promise.all([getProduct(slug), getProducts()]);
  // Other flavours, for internal linking; mixed-case slugs are legacy duplicates that redirect
  const related = allProducts
    .filter((p) => p.slug !== productData.slug && p.slug === p.slug.toLowerCase() && p.isActive !== false)
    .slice(0, 4);

  return (
    <>
      <JsonLd data={productJsonLd(productData, slug)} />
      <div className="page-container pt-6">
        <Breadcrumb
          separator={<ChevronRight size={14} />}
          items={[
            { label: "Shop", href: "/product" },
            { label: productData.name, href: `/product/${slug}` },
          ]}
        />
        <ProductDetail productdetails={productData} />
      </div>
      <ProductContent name={productData.name} content={getProductContent(slug)} />
      <BrewingGuide />
      {related.length > 0 && (
        <section className="page-container py-16" aria-labelledby="related-heading">
          <h2 id="related-heading" className="mb-8 font-heading text-3xl text-espresso">You may also like</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {related.map((product) => (
              <CoffeeCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
    </>
  )
}
