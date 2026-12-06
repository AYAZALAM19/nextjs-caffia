import PolicyPage, { type PolicySection } from "@/components/PolicyPage";
import { site } from "@/lib/site";

export const metadata = {
  title: "Shipping & Cancellation Policy",
  alternates: { canonical: "/shipping-policy" },
  description:
    "Caffia shipping and cancellation policy: delivery across India in 3–7 business days, ₹100 shipping on prepaid orders, and order cancellation rules.",
};

const sections: PolicySection[] = [
  {
    title: "1. Delivery timeline",
    paragraphs: [
      "We ship across India. Orders are generally delivered within 3–7 business days from order confirmation. Delivery to certain PIN codes may take longer.",
    ],
  },
  {
    title: "2. Shipping charges",
    points: ["₹100 for all prepaid orders."],
  },
  {
    title: "3. Order cancellations",
    paragraphs: ["Prepaid orders cannot be cancelled once placed. Cancellation requests will not be accepted for:"],
    points: ["Orders that have already been dispatched.", "Orders placed during sales or promotional offers."],
  },
  {
    title: "4. Company and address details",
    paragraphs: [
      `Marketed by: ${site.legalName}`,
      `Address: ${site.address.streetAddress}, ${site.address.addressLocality} – ${site.address.postalCode}, ${site.address.addressRegion}, India.`,
    ],
  },
  {
    title: "5. Manufacturer information",
    paragraphs: [
      "For manufacturer details, please refer to the first two characters of the Batch Number printed on the product.",
    ],
  },
];

export default function ShippingPolicyPage() {
  return <PolicyPage title="Shipping & Cancellation Policy" path="/shipping-policy" intro={[]} sections={sections} />;
}
