import { ChevronRight } from "lucide-react";
import Breadcrumb from "@/components/layout/Breadcrumb";

export const metadata = {
  title: "Returns & Refund Policy",
  alternates: { canonical: "/returns-policy" },
  description:
    "Caffia returns and refund policy: food products are non-returnable; report damaged, incorrect or missing items within 12 hours with an unboxing video.",
};

const CONTACT_EMAIL = "hellocaffia@gmail.com";
const CONTACT_PHONE = "9987593874";

const sections: { title: string; points: React.ReactNode[] }[] = [
  {
    title: "1. Return eligibility",
    points: [
      "All food and beverage products are non-returnable once delivered. Returns are strictly prohibited except under the following conditions:",
      <>
        Any eligible issue must be reported within 12 hours of delivery to{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-caffia underline">{CONTACT_EMAIL}</a> or by
        call/WhatsApp at{" "}
        <a href={`tel:+91${CONTACT_PHONE}`} className="font-semibold text-caffia underline">{CONTACT_PHONE}</a>, with
        timestamped evidence.
      </>,
      "The report must be accompanied by a clear unboxing video showing the order ID, packaging, and the product's physical condition in real time.",
      "The return parcel must be received within 3 calendar days from the delivery date. Any delay voids eligibility.",
    ],
  },
  {
    title: "2. Condition requirements",
    points: [
      "Returned items must be in pristine, unused condition, with all original tags, paperwork, and packaging fully intact. Any deviation disqualifies the return.",
      "Apparel and frothers are expressly excluded from returns or exchanges.",
      "Issues with frothers (including missing parts or non-functionality) may be reported for return within 7 days of receiving the order. Beyond this period, the device is not warranted.",
    ],
  },
  {
    title: "3. Return shipping terms",
    points: [
      "The customer exclusively bears all shipping costs.",
      "Return shipping must use a trackable, insured carrier. Proof of shipment and delivery must be provided; failure to provide this proof will nullify the return.",
    ],
  },
  {
    title: "4. Inspection, approval & refund",
    points: [
      "Upon receipt, all returns undergo a strict inspection process. Only items meeting every requirement above can be approved.",
      "Prepaid orders (if approved): a refund, minus shipping costs, will be processed within 5–7 business days via the original payment method.",
      "Cash-on-delivery orders (if approved): a digital discount code equal to the product value will be issued. The code is valid for 30 days. Shipping costs are not reimbursed.",
      "Lost orders: if an order shows as delivered on our panel but has not been received by the customer, an investigation will take 10–12 days. If the order has returned to the warehouse, a refund will be processed within the next 24–72 hours after the investigation.",
      "If rejected: if a return is rejected (for example, due to a missing video, worn item, damaged packaging, or missed timeline), the return and refund are void. The item will be returned to the customer, if feasible, at the customer's shipping expense.",
      <>
        If you do not receive the refund within the stipulated time and it has been processed from our end, please
        contact your bank. If your bank confirms that no such transaction is present, contact us at{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-caffia underline">{CONTACT_EMAIL}</a> and we
        will help resolve your query.
      </>,
    ],
  },
  {
    title: "5. Damaged, incorrect, or missing items",
    points: [
      "Any damaged, incorrect, or missing item must be reported within 12 hours of delivery, subject to the same unboxing-video requirement.",
      "Upon validation, you will receive a discount code equivalent to the product value, usable for 30 days. No refunds or reshipments will be provided.",
      "Failure to comply (including a missing video, late report, or lack of proof) results in forfeiture of the remedy.",
    ],
  },
  {
    title: "6. Policy breach & enforcement",
    points: [
      "We reserve the right to refuse any return at our sole discretion, particularly in cases of repeated violations or policy abuse (for example, multiple orders or frequent return requests).",
      "Account privileges may be suspended or terminated if abuse is detected, without prior notice.",
      "Shipping fees, whether for original delivery or return, are non-refundable under any circumstances, including cancellations, returns, or goods deemed faulty.",
    ],
  },
  {
    title: "7. Storage conditions",
    points: [
      "Store the product in a cool, dry, non-humid place. Do not use a wet spoon in the jar. We are not liable for negligence in storage by the customer, and such cases are not refundable.",
      "The white substance in the coffee consists of flavouring particles and is not fungus. Please shake the jar well before use.",
    ],
  },
];

export default function ReturnsPolicyPage() {
  return (
    <div className="page-container pb-20 pt-6">
      <Breadcrumb separator={<ChevronRight size={14} />} items={[{ label: "Returns & Refund Policy", href: "/returns-policy" }]} />

      <div className="mx-auto mt-8 max-w-3xl">
        <h1 className="font-heading text-4xl text-espresso md:text-5xl">Returns &amp; Refund Policy</h1>
        <p className="mt-3 text-roast">Please read this policy carefully before placing an order.</p>

        <div className="mt-10 space-y-10">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="mb-3 font-heading text-2xl text-espresso">{section.title}</h2>
              <ul className="list-disc space-y-2 pl-5 leading-relaxed text-gray-700">
                {section.points.map((point, i) => (
                  <li key={i}>{point}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <p className="mt-12 rounded-2xl border border-latte bg-white/60 p-5 text-gray-700">
          For assistance, contact{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-caffia underline">{CONTACT_EMAIL}</a> or{" "}
          <a href={`tel:+91${CONTACT_PHONE}`} className="font-semibold text-caffia underline">{CONTACT_PHONE}</a>.
        </p>
      </div>
    </div>
  );
}
