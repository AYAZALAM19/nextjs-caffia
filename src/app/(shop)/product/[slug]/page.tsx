import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { ChevronRight } from 'lucide-react'
import ProductDetail from "@/components/ProductDetails";
import Breadcrumb from "@/components/layout/Breadcrumb";
import JsonLd from "@/components/seo/JsonLd";
import { ProductDetailsResponse } from "@/lib/types/product";
import { site } from "@/lib/site";
import { canonicalSlug, productJsonLd, safeSeoText, summarize } from "@/lib/product-jsonld";
import { getProductContent } from "@/lib/product-seo";
import ProductContent from "@/components/ProductContent";
import CoffeeCard from "@/components/CoffeeCard";
import { getProducts } from "@/lib/api/products";
import { legacyProductTarget } from "@/lib/product-redirect";
import { displayName } from "@/lib/product-names";
import { getReviews } from "@/lib/reviews";
import ProductReviews from "@/components/ProductReviews";

interface ProductsPageProps {
  params: Promise<{ slug: string }>
};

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
    // Old URLs (see legacyProductSlugs) go to the live product in one hop, once the old slug is gone
    const legacyTarget = legacyProductTarget(slug);
    if (res.status === 404 && legacyTarget) permanentRedirect(`/product/${legacyTarget}`);
    if (res.status === 404 && slug !== canonicalSlug(slug)) permanentRedirect(`/product/${canonicalSlug(slug)}`);
    notFound();
  }
  return res.json();
}

export async function generateMetadata({ params }: ProductsPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  const prices = product.variants.filter((v) => v.isActive).map((v) => Number(v.price));
  const fromPrice = prices.length ? Math.min(...prices) : null;

  const content = getProductContent(slug);
  // Pack sizes make otherwise-identical 50g / 100g product pages distinguishable
  const weights = [...new Set(product.variants.filter((v) => v.isActive).map((v) => `${v.weightGrams}g`))].join(" & ");

  const fallbackDescription =
    content?.description ||
    summarize(product.description) ||
    `Buy ${product.name} by Caffia online${fromPrice ? ` from ₹${fromPrice}` : ""}. Delivered across India.`;
  const description = safeSeoText(product.seoDescription, fallbackDescription, product.is100Arabica);
  const image = product.images?.[0] || product.imageUrl;
  const fallbackTitle =
    content?.title ||
    [product.name, /coffee/i.test(product.name) ? "" : "Instant Coffee", weights].filter(Boolean).join(" ");
  // seoTitle is the full title (already ends with "| Caffia"), so it skips the site template
  const seoTitle = product.seoTitle?.trim() ? safeSeoText(product.seoTitle, "", product.is100Arabica) : "";
  const fullTitle = seoTitle || `${fallbackTitle} | ${site.name}`;

  return {
    title: seoTitle ? { absolute: seoTitle } : fallbackTitle,
    description,
    alternates: { canonical: `/product/${canonicalSlug(slug)}` },
    openGraph: {
      type: "website",
      url: `/product/${canonicalSlug(slug)}`,
      title: fullTitle,
      description,
      images: image ? [{ url: image, alt: product.name }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function ProductsPage({ params }: ProductsPageProps) {
  const { slug } = await params;
  const [product, { data: allProducts }] = await Promise.all([getProduct(slug), getProducts()]);
  const reviews = await getReviews(product.id);
  // The admin's H1 wins; until it is set, use the fallback heading written for this product
  const productData = { ...product, h1: product.h1 || getProductContent(product.slug)?.h1 || null };
  // Other flavours, for internal linking; mixed-case slugs are legacy duplicates that redirect
  const related = allProducts
    .filter((p) => p.slug !== productData.slug && p.slug === p.slug.toLowerCase() && p.isActive !== false)
    .slice(0, 4);

  return (
    <>
      <JsonLd data={productJsonLd(productData, slug, reviews)} />
      <div className="page-container pt-6">
        <Breadcrumb
          separator={<ChevronRight size={14} />}
          items={[
            { label: "Shop", href: "/product" },
            { label: displayName(productData.slug, productData.name), href: `/product/${slug}` },
          ]}
        />
        <ProductDetail productdetails={productData} intro={getProductContent(productData.slug)?.intro} />
      </div>
      <ProductContent product={productData} content={getProductContent(productData.slug)} />
      <ProductReviews productId={productData.id} reviews={reviews} />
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
