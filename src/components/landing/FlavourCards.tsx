import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SectionHeading from "./SectionHeading";
import { PRODUCT_SLUGS as SLUG, productPath } from "@/lib/product-slugs";

// Taste lines only use what the client has confirmed about each blend.
const flavours = [
  { slug: SLUG.frenchVanilla, name: "French Vanilla", text: "Smooth vanilla coffee, hot or cold." },
  { slug: SLUG.turkishHazelnut, name: "Turkish Hazelnut", text: "A nutty, chocolatey hazelnut flavour." },
  { slug: SLUG.originalClassic, name: "Original Classic", text: "Smooth medium roast for every kind of cup." },
  { slug: SLUG.extraStrong, name: "Extra Strong", text: "Our boldest blend: 70% coffee and 30% chicory." },
];

export default function FlavourCards() {
  return (
    <section className="page-container py-16 md:py-24">
      <SectionHeading
        eyebrow="Flavours"
        title="Flavoured instant coffee for every mood"
        description="Pick the one that matches your morning, your afternoon slump or your late-night chat."
      />
      <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {flavours.map((f) => (
          <li key={f.slug}>
            <Link
              href={productPath(f.slug)}
              className="group flex h-full flex-col rounded-2xl border border-latte bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-espresso/10"
            >
              <h3 className="font-heading text-2xl text-espresso group-hover:text-caffia">{f.name}</h3>
              <p className="mt-2 flex-1 leading-relaxed text-roast">{f.text}</p>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-caffia">
                Shop {f.name}
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
