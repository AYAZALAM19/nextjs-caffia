import Image from 'next/image'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import Breadcrumb from '@/components/layout/Breadcrumb'
import { posts } from '@/lib/blog'

export const metadata = {
  title: "Coffee Blog – Recipes & Brewing Tips",
  description: "Instant coffee recipes from Caffia Coffee: cold coffee, vanilla latte, hazelnut coffee and strong coffee you can make at home.",
  alternates: { canonical: "/blog" },
};

function Blog() {
  return (
    <div className="page-container pb-20 pt-6">
      <Breadcrumb separator={<ChevronRight size={14} />} capitalizeLinks />
      <h1 className="mt-8 font-heading text-4xl text-espresso md:text-5xl">Coffee Blog</h1>
      <p className="mt-3 max-w-xl text-roast">Recipes and brewing tips for making better instant coffee at home.</p>

      <ul className="mt-10 grid gap-6 md:grid-cols-2">
        {posts.map((post) => (
          <li key={post.slug} className="overflow-hidden rounded-2xl border border-latte bg-white/60 transition-shadow hover:shadow-md">
            <Link href={`/blog/${post.slug}`} tabIndex={-1} aria-hidden="true">
              <Image src={post.image} alt={post.imageAlt} width={1200} height={630} unoptimized className="aspect-[1200/630] w-full object-cover" />
            </Link>
            <div className="p-6">
            <h2 className="font-heading text-2xl text-espresso">
              <Link href={`/blog/${post.slug}`} className="hover:text-caffia">{post.title}</Link>
            </h2>
            <p className="mt-2 leading-relaxed text-gray-700">{post.description}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Blog
