import Faq, { type FaqItem } from "@/components/Faq";

// TODO(client): answers for the Arabica and cups-per-100g questions. <Faq> hides a question until
// it has an answer, so these two appear (and enter the FAQPage JSON-LD) only once filled in.
const items: FaqItem[] = [
  { q: "Is Caffia instant coffee 100% Arabica?", a: "" },
  {
    q: "Can I make cold coffee with Caffia instant coffee?",
    a: "Yes. Dissolve the coffee in a little warm water, then add cold milk and ice. Our cold coffee recipe on the blog shows the exact quantities.",
  },
  {
    q: "What is the difference between freeze dried and agglomerated coffee?",
    a: "Freeze dried coffee is brewed, frozen and then dried into granules. Agglomerated coffee is a fine coffee powder steamed so it clumps into larger granules that dissolve easily.",
  },
  { q: "How many cups does a 100g jar make?", a: "" },
  {
    q: "Do you deliver across India?",
    a: "Yes. We deliver across India, usually in 3 to 7 business days. Details are in our shipping policy.",
  },
  {
    q: "Do you supply instant coffee to offices?",
    a: "Yes. For office and bulk orders, get in touch through our contact page and tell us what you need.",
  },
];

export default function HomeFaq() {
  return <Faq title="Frequently asked questions" items={items} className="page-container py-16 md:py-24 lg:max-w-4xl" />;
}
