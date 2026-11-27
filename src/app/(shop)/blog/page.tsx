import React from 'react'
import { ChevronRight } from 'lucide-react'
import Breadcrumb from '@/components/layout/Breadcrumb'
export const metadata = {
  title: "Coffee Blog – Recipes & Brewing Tips",
  description: "Instant coffee recipes, cold coffee ideas and brewing tips from Caffia Coffee. New articles coming soon.",
  alternates: { canonical: "/blog" },
  // TODO: remove noindex once real articles are published
  robots: { index: false, follow: true },
};

function Blog() {
  return (
    <div className="page-container pt-6">
      <Breadcrumb separator={<ChevronRight size={14} />} capitalizeLinks />
      <h1 className="mt-8 font-heading text-4xl text-espresso md:text-5xl">Coffee Blog</h1>
      <p className="mt-3 max-w-xl pb-20 text-roast">
        Recipes and brewing tips for instant coffee are on the way. Check back soon.
      </p>
    </div>
  )
}

export default Blog