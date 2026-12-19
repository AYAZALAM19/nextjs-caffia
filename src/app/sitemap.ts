import type { MetadataRoute } from "next";
import { getProducts, getProductUpdatedAt } from "@/lib/api/products";
import { absoluteUrl } from "@/lib/site";
import { posts } from "@/lib/blog";
import { knownProductSlugs, productPath } from "@/lib/product-slugs";

// Rebuild the sitemap hourly so new products show up without a redeploy
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Static page dates: change one when you change what that page says
  const newestPost = posts.map((post) => post.date).sort().at(-1);
  const staticPages: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified: "2026-12-17", changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/product"), lastModified: "2026-12-19", changeFrequency: "daily", priority: 0.9 },
    { url: absoluteUrl("/about"), lastModified: "2026-12-13", changeFrequency: "monthly", priority: 0.6 },
    { url: absoluteUrl("/contact"), lastModified: "2026-12-13", changeFrequency: "yearly", priority: 0.5 },
    { url: absoluteUrl("/returns-policy"), lastModified: "2026-12-06", changeFrequency: "yearly", priority: 0.3 },
    { url: absoluteUrl("/privacy-policy"), lastModified: "2026-12-06", changeFrequency: "yearly", priority: 0.2 },
    { url: absoluteUrl("/shipping-policy"), lastModified: "2026-12-06", changeFrequency: "yearly", priority: 0.3 },
    { url: absoluteUrl("/terms-and-conditions"), lastModified: "2026-12-06", changeFrequency: "yearly", priority: 0.2 },
    { url: absoluteUrl("/blog"), lastModified: newestPost, changeFrequency: "weekly", priority: 0.6 },
    ...posts.map((post) => ({
      url: absoluteUrl(`/blog/${post.slug}`),
      lastModified: post.date,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];

  const { data, failed } = await getProducts(50); // 50 is the API's page limit
  const live = data
    // Mixed-case slugs 301 to lowercase in middleware, so only list the final URL
    .filter((p) => p.slug && p.slug === p.slug.toLowerCase() && p.isActive !== false);
  // A sleeping or broken API must not drop products from the sitemap
  const products: { slug: string; updatedAt?: string; imageUrl?: string }[] =
    failed || !live.length ? knownProductSlugs.map((slug) => ({ slug })) : live;

  const usingFallback = failed || !live.length;
  const dates = await Promise.all(
    products.map((p) => p.updatedAt ?? (usingFallback ? undefined : getProductUpdatedAt(p.slug)))
  );

  const productPages: MetadataRoute.Sitemap = products.map((p, i) => ({
    url: absoluteUrl(productPath(p.slug)),
    lastModified: dates[i],
    changeFrequency: "weekly",
    priority: 0.8,
    images: p.imageUrl ? [p.imageUrl] : undefined,
  }));

  return [...staticPages, ...productPages];
}
