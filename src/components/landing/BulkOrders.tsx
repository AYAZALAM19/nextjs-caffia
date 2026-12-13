import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function BulkOrders() {
  return (
    <section className="page-container pb-16 md:pb-24">
      <div className="rounded-[2rem] border border-latte bg-white px-6 py-12 text-center md:py-16">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-caramel">Business</p>
        <h2 className="mx-auto max-w-2xl font-heading text-3xl text-espresso md:text-4xl">
          Instant coffee for offices and bulk orders
        </h2>
        <p className="mx-auto mt-4 max-w-xl leading-relaxed text-roast md:text-lg">
          Stocking a pantry or planning a big order? Tell us what you need and we will help with bulk and office orders.
        </p>
        <Link
          href="/contact"
          className="group mt-8 inline-flex items-center gap-2 rounded-full bg-caffia px-7 py-3.5 text-sm font-semibold text-cream transition-colors hover:bg-caffia-dark"
        >
          Contact us for bulk orders
          <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </section>
  );
}
