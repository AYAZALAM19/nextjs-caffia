import Link from "next/link";
import { posts } from "@/lib/blog";
import SectionHeading from "./SectionHeading";

export default function BlogRecipes() {
  return (
    <section className="page-container py-16 md:py-24">
      <SectionHeading
        eyebrow="From the blog"
        title="Coffee recipes from our blog"
        description="Simple, step by step recipes you can make at home with instant coffee."
      />
      <ul className="mt-12 grid gap-4 sm:grid-cols-2">
        {posts.map((post) => (
          <li key={post.slug}>
            <Link
              href={`/blog/${post.slug}`}
              className="group block h-full rounded-2xl border border-latte bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-espresso/10"
            >
              <h3 className="font-heading text-xl text-espresso group-hover:text-caffia">{post.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-roast">{post.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
