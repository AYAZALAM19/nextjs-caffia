import JsonLd from "@/components/seo/JsonLd";

export type FaqItem = { q: string; a: string };

// Only questions that already have an answer are shown. The visible list and the FAQPage
// JSON-LD are built from this same list, so they always match word for word.
export const answeredFaqs = (items?: FaqItem[] | null): FaqItem[] =>
  (items ?? []).filter((item) => item?.q?.trim() && item?.a?.trim());

export default function Faq({ title, items, className }: { title: string; items?: FaqItem[] | null; className?: string }) {
  const faqs = answeredFaqs(items);
  if (faqs.length === 0) return null;

  return (
    <section className={className ?? "page-container my-12 lg:max-w-4xl"}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />
      <h2 className="mb-4 font-heading text-2xl text-espresso md:text-3xl">{title}</h2>
      <div className="divide-y rounded-2xl border border-latte bg-white/60">
        {faqs.map((f) => (
          <details key={f.q} className="group p-5">
            <summary className="cursor-pointer list-none font-medium text-espresso">
              <h3 className="inline text-base font-medium">{f.q}</h3>
            </summary>
            <p className="mt-2 leading-relaxed text-roast">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
