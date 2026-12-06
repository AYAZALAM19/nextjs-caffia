import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/api/products";
import { absoluteUrl } from "@/lib/site";
import { posts } from "@/lib/blog";

// Rebuild the sitemap hourly so new products show up without a redeploy
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/product"), changeFrequency: "daily", priority: 0.9 },
    { url: absoluteUrl("/menu"), changeFrequency: "weekly", priority: 0.7 },
    { url: absoluteUrl("/about"), changeFrequency: "monthly", priority: 0.6 },
    { url: absoluteUrl("/contact"), changeFrequency: "yearly", priority: 0.5 },
    { url: absoluteUrl("/returns-policy"), changeFrequency: "yearly", priority: 0.3 },
    { url: absoluteUrl("/privacy-policy"), changeFrequency: "yearly", priority: 0.2 },
    { url: absoluteUrl("/shipping-policy"), changeFrequency: "yearly", priority: 0.3 },
    { url: absoluteUrl("/terms-and-conditions"), changeFrequency: "yearly", priority: 0.2 },
    { url: absoluteUrl("/blog"), changeFrequency: "weekly", priority: 0.6 },
    ...posts.map((post) => ({
      url: absoluteUrl(`/blog/${post.slug}`),
      lastModified: post.date,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];

  const { data } = await getProducts();
  const productPages: MetadataRoute.Sitemap = data
    // Mixed-case slugs 301 to lowercase in middleware, so only list the final URL
    .filter((p) => p.slug && p.slug === p.slug.toLowerCase() && p.isActive !== false)
    .map((p) => ({
      url: absoluteUrl(`/product/${p.slug}`),
      changeFrequency: "weekly",
      priority: 0.8,
      images: p.imageUrl ? [p.imageUrl] : undefined,
    }));

  return [...staticPages, ...productPages];
}
