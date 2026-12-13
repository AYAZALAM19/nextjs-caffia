import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SectionHeading from "./SectionHeading";

// Same quantities as the cold coffee recipe on the blog.
const steps = [
  { title: "Add the coffee", text: "Put 2 teaspoons of Caffia instant coffee, and sugar to taste, in your cup." },
  { title: "Add water or milk", text: "Pour in hot water or hot milk. For cold coffee, dissolve it in a little warm water, then add cold milk and ice." },
  { title: "Stir and enjoy", text: "Stir or whisk until it is smooth, then sip your cafe-style coffee." },
];

export default function AboutProduct() {
  return (
    <section className="page-container py-16 md:py-24">
      <SectionHeading
        eyebrow="Three easy steps"
        title="How to make Caffia instant coffee"
        description="No machine, no waiting. Hot or cold, it takes about a minute."
      />

      <ol className="mt-14 grid gap-6 md:grid-cols-3">
        {steps.map((step, i) => (
          <li key={step.title} className="rounded-2xl border border-latte bg-white p-6">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-crema font-heading text-lg text-caffia">
              {i + 1}
            </span>
            <h3 className="mt-5 font-heading text-2xl text-espresso">{step.title}</h3>
            <p className="mt-2 leading-relaxed text-roast">{step.text}</p>
          </li>
        ))}
      </ol>

      <div className="mt-10 text-center">
        <Link
          href="/blog/how-to-make-cold-coffee-with-instant-coffee"
          className="group inline-flex items-center gap-2 text-sm font-semibold text-caffia"
        >
          See our full cold coffee recipe
          <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </section>
  );
}
