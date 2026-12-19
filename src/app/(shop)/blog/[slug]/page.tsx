import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight, ChevronRight } from "lucide-react";
import Breadcrumb from "@/components/layout/Breadcrumb";
import JsonLd from "@/components/seo/JsonLd";
import Faq from "@/components/Faq";
import { getPost, posts, recipeJsonLd } from "@/lib/blog";
import { absoluteUrl, site } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => posts.map((post) => ({ slug: post.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  const url = `/blog/${post.slug}`;
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: url },
    openGraph: { type: "article", url, title: post.title, description: post.description, images: [{ url: post.image, alt: post.imageAlt }] },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const url = absoluteUrl(`/blog/${post.slug}`);
  const others = posts.filter((p) => p.slug !== post.slug);
  const recipe = recipeJsonLd(post);

  return (
    <div className="page-container pb-20 pt-6">
      <JsonLd
        data={[
          ...(recipe ? [recipe] : []),
          {
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.title,
            description: post.description,
            datePublished: post.date,
            image: absoluteUrl(post.image),
            mainEntityOfPage: url,
            author: { "@id": `${site.url}/#organization` },
            publisher: { "@id": `${site.url}/#organization` },
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
              { "@type": "ListItem", position: 2, name: "Blog", item: absoluteUrl("/blog") },
              { "@type": "ListItem", position: 3, name: post.title, item: url },
            ],
          },
        ]}
      />
      <Breadcrumb
        separator={<ChevronRight size={14} />}
        items={[
          { label: "Blog", href: "/blog" },
          { label: post.title, href: `/blog/${post.slug}` },
        ]}
      />

      <article className="mx-auto mt-8 max-w-3xl">
        <h1 className="font-heading text-4xl text-espresso md:text-5xl">{post.title}</h1>
        <Image
          src={post.image}
          alt={post.imageAlt}
          width={1200}
          height={630}
          priority
          unoptimized
          className="mt-8 w-full rounded-2xl border border-latte"
        />
        <p className="mt-6 text-lg leading-relaxed text-roast">{post.intro}</p>
        <p className="mt-3 text-gray-700">
          Try it with{" "}
          <Link href={`/product/${post.productSlug}`} className="font-medium text-caffia underline">
            {post.productAnchor}
          </Link>
          .
          {post.alsoProducts && (
            <>
              {" "}Prefer a flavour? Try our{" "}
              {post.alsoProducts.map((p, i) => (
                <Fragment key={p.slug}>
                  {i > 0 && " or "}
                  <Link href={`/product/${p.slug}`} className="font-medium text-caffia underline">{p.anchor}</Link>
                </Fragment>
              ))}
              .
            </>
          )}
        </p>

        <div className="mt-10 space-y-10">
          {post.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="mb-3 font-heading text-2xl text-espresso">{section.heading}</h2>
              {section.paragraphs?.map((text) => (
                <p key={text} className="leading-relaxed text-gray-700">{text}</p>
              ))}
              {section.ingredients ? (
                <ul className="list-disc space-y-2 pl-5 leading-relaxed text-gray-700">
                  {section.ingredients.map((item) => <li key={item}>{item}</li>)}
                </ul>
              ) : null}
              {section.steps ? (
                <ol className="list-decimal space-y-2 pl-5 leading-relaxed text-gray-700">
                  {section.steps.map((step) => <li key={step}>{step}</li>)}
                </ol>
              ) : null}
            </section>
          ))}
        </div>

        <Faq title="Frequently asked questions" items={post.faqs} className="mt-12" />

        <div className="mt-12 rounded-2xl border border-latte bg-white/60 p-6">
          <p className="text-gray-700">Try this with Caffia {post.productName} instant coffee.</p>
          <Link
            href={`/product/${post.productSlug}`}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-caffia px-6 py-3 text-sm font-semibold text-cream transition-colors hover:bg-caffia-dark"
          >
            Shop {post.productName} coffee <ArrowRight size={16} />
          </Link>
        </div>

        <h2 className="mt-12 font-heading text-2xl text-espresso">More from the blog</h2>
        <ul className="mt-3 space-y-2">
          {others.map((other) => (
            <li key={other.slug}>
              <Link href={`/blog/${other.slug}`} className="text-caffia underline">{other.title}</Link>
            </li>
          ))}
        </ul>
      </article>
    </div>
  );
}
