import PolicyPage, { type PolicySection } from "@/components/PolicyPage";
import { site } from "@/lib/site";

export const metadata = {
  title: "Privacy Policy",
  alternates: { canonical: "/privacy-policy" },
  description:
    "How Caffia collects, uses and protects your personal information when you browse, create an account or order on caffia.in.",
};

// Written from what the website actually does. Update it whenever the site starts collecting
// something new (for example a newsletter or a working contact form).
const intro = [
  `This Privacy Policy explains how ${site.legalName} (“Caffia”, “we”, “us”) collects and uses your personal information when you use caffia.in. By using the website you agree to this policy. Last updated: 6 December 2026.`,
];

const sections: PolicySection[] = [
  {
    title: "1. Information we collect",
    paragraphs: ["We collect only what we need to run the store:"],
    points: [
      "Account details: your name, email address, mobile number and password. Your password is stored in a scrambled (hashed) form, not as plain text.",
      "Delivery details: the addresses you save, so we can deliver your order.",
      "Order details: the products you buy, the amount, the delivery status and your order history.",
      "Payment status: whether your payment succeeded, with the reference numbers Razorpay gives us. We do not store your card, UPI or bank details.",
      "Usage information: pages visited, clicks, device and browser type, collected through the analytics tools described below.",
    ],
  },
  {
    title: "2. How we use your information",
    points: [
      "To create and manage your account, take and deliver your orders and send order confirmations.",
      "To answer your questions and handle returns and refunds under our policies.",
      "To keep the website secure and prevent misuse.",
      "To understand how visitors use the website so we can fix problems and improve it.",
      "To meet legal, tax and accounting obligations.",
    ],
  },
  {
    title: "3. Payments",
    paragraphs: [
      "Payments are processed by Razorpay. When you pay, you enter your payment details on Razorpay’s secure payment window, and we do not store your card, UPI or bank details. Razorpay handles that information under its own privacy policy.",
    ],
  },
  {
    title: "4. Analytics and cookies",
    points: [
      "We use cookies that are needed to keep you signed in and your cart working.",
      "We use Google Analytics to measure visits to the website.",
      "We use Microsoft Clarity to understand how people use our pages. Clarity can record clicks, scrolling, mouse movement, device and browser information, and the pages you view. We ask it to mask sensitive form fields.",
      "You can block or delete cookies in your browser settings. Parts of the website, such as signing in, may not work without them.",
    ],
  },
  {
    title: "5. Who we share information with",
    paragraphs: ["We do not sell your personal information. We share it only with service providers who help us run the store, and only what they need:"],
    points: [
      "Razorpay, to process your payment.",
      "Delivery and courier partners, who receive your name, phone number and address to deliver your order.",
      "Our website hosting, database and email providers, who store and send information on our behalf.",
      "Google and Microsoft, for the analytics described above.",
      "Authorities, when the law requires it.",
    ],
  },
  {
    title: "6. How long we keep your information",
    paragraphs: [
      "We keep your account and order information for as long as your account is active and as long as we need it for returns, accounting and legal reasons. After that we delete it or remove what identifies you.",
    ],
  },
  {
    title: "7. Your choices",
    paragraphs: [
      `You can ask us to show you the information we hold about you, correct it, or delete your account by writing to ${site.email}. We may need to keep some order records where the law requires it.`,
    ],
  },
  {
    title: "8. Security",
    paragraphs: [
      "We take reasonable steps to protect your information, including storing passwords in hashed form and using encrypted connections. No website can promise complete security, so please choose a strong password and keep it private.",
    ],
  },
  {
    title: "9. Children",
    paragraphs: [
      "The website is meant for adults. We do not knowingly collect information from children. If you believe a child has given us information, please contact us and we will delete it.",
    ],
  },
  {
    title: "10. Changes to this policy",
    paragraphs: [
      "We may update this policy from time to time. The latest version will always be on this page, with its date at the top.",
    ],
  },
  {
    title: "11. Contact us",
    paragraphs: [
      `Company: ${site.legalName}`,
      `Address: ${site.address.streetAddress}, ${site.address.addressLocality} – ${site.address.postalCode}, ${site.address.addressRegion}, India`,
      `Email: ${site.email}`,
      `Phone / WhatsApp: ${site.phoneDisplay}`,
    ],
  },
];

export default function PrivacyPolicyPage() {
  return <PolicyPage title="Privacy Policy" path="/privacy-policy" intro={intro} sections={sections} />;
}
