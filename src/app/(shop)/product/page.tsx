import React from "react";
import Link from "next/link";
import Breadcrumb from "@/components/layout/Breadcrumb";
import CoffeeCard from "@/components/CoffeeCard";
import { ChevronRight } from 'lucide-react';
import ProductsUnavailable from "@/components/ProductsUnavailable";
import { getProducts } from "@/lib/api/products";
import Faq from "@/components/Faq";

export const metadata = {
  title: { absolute: "Buy Instant Coffee Powder Online in India | Caffia" },
  description:
    "Shop Caffia instant coffee powder online: French Vanilla, Turkish Hazelnut, Original Classic, Agglo Classic and Extra Strong. Delivered across India.",
  alternates: { canonical: "/product" },
};

// TODO(client): fill "type" (freeze dried / agglomerated) per product once confirmed.
const comparison = [
  { name: "French Vanilla", href: "/product/french-vanilla", taste: "Smooth, with vanilla", type: "", bestFor: "Vanilla coffee, hot or cold" },
  { name: "Turkish Hazelnut", href: "/product/turkish-hazelnut", taste: "Nutty and chocolatey hazelnut", type: "", bestFor: "Hot or iced hazelnut coffee" },
  { name: "Original Classic", href: "/product/original-classic", taste: "Smooth, medium roast", type: "Medium roast", bestFor: "Black coffee, cappuccino-style drinks and thick cold coffee" },
  { name: "Agglo Classic", href: "/product/agglo-classic", taste: "Smooth, medium roast", type: "", bestFor: "A smooth daily cup" },
  { name: "Extra Strong", href: "/product/extra-strong", taste: "Bold and full-bodied", type: "70% coffee, 30% chicory", bestFor: "A strong, South Indian style cup" },
];

const shopFaqs = [
  {
    q: "How do I use instant coffee powder?",
    a: "Add about 2 teaspoons of powder to a cup with sugar to taste, pour in hot water or hot milk, and stir until it dissolves. For cold coffee, dissolve it in a little warm water first, then add cold milk and ice.",
  },
  {
    q: "Which instant coffee is best for cold coffee?",
    a: "Any of our blends works for cold coffee. Our cold coffee recipe uses Original Classic, and French Vanilla and Turkish Hazelnut add flavour.",
  },
  {
    q: "Is instant coffee powder the same as filter coffee?",
    a: "No. Filter coffee is brewed from ground coffee through a filter, while instant coffee is already brewed and dried, so it dissolves in hot water or milk in seconds.",
  },
  {
    q: "How should I store instant coffee?",
    a: "Keep the jar tightly closed in a cool, dry place and always use a dry spoon, so moisture does not get in.",
  },
];

async function ProductsPage() {
  const productsResponse = await getProducts();
  const products = productsResponse.data;
  const failed = productsResponse.failed;

  return (
    <div className="page-container pb-20 pt-6">
      <Breadcrumb separator={<ChevronRight size={14} />} capitalizeLinks />

      <div className="mt-8 flex flex-col justify-between gap-4 border-b border-latte pb-8 md:flex-row md:items-end">
        <div>
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-caramel">Shop</p>
          <h1 className="font-heading text-4xl text-espresso md:text-5xl">Instant Coffee Powder – Shop All Flavours</h1>
          <p className="mt-3 max-w-xl text-roast">
            Freshly roasted blends and instant coffees — pick your perfect cup.
          </p>
        </div>
        {!failed && <p className="text-sm text-roast">{products.length} products</p>}
      </div>

      <h2 className="mt-10 font-heading text-2xl text-espresso md:text-3xl">All Caffia instant coffees</h2>

      {products.length > 0 ? (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <CoffeeCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <ProductsUnavailable failed={failed} />
      )}

      <section className="mt-16">
        <h2 className="font-heading text-2xl text-espresso md:text-3xl">Which Caffia coffee is right for you?</h2>
        <div className="mt-6 overflow-x-auto rounded-2xl border border-latte bg-white">
          <table className="w-full min-w-[640px] text-left text-sm md:text-base">
            <thead className="bg-crema/60 text-espresso">
              <tr>
                <th scope="col" className="p-4">Coffee</th>
                <th scope="col" className="p-4">Taste</th>
                <th scope="col" className="p-4">Type</th>
                <th scope="col" className="p-4">Best for</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-latte text-roast">
              {comparison.map((row) => (
                <tr key={row.name}>
                  <th scope="row" className="p-4 font-semibold text-espresso">
                    <Link href={row.href} className="hover:text-caffia">{row.name}</Link>
                  </th>
                  <td className="p-4">{row.taste}</td>
                  <td className="p-4">{row.type || "—"}</td>
                  <td className="p-4">{row.bestFor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="font-heading text-2xl text-espresso md:text-3xl">Freeze dried vs agglomerated instant coffee</h2>
        <p className="mt-4 leading-relaxed text-roast">
          Both are instant coffee, made by drying brewed coffee. Freeze dried coffee is frozen first and then dried,
          which gives light, crunchy granules. Agglomerated coffee is a fine powder that is steamed so it clumps into
          larger granules, which dissolve quickly and evenly. Either way, you get a quick cup: just add hot water or milk.
        </p>
      </section>

      <Faq title="Instant coffee FAQs" items={shopFaqs} className="mt-16 max-w-3xl" />
    </div>
  );
}

export default ProductsPage;
