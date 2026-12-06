import PolicyPage, { type PolicySection } from "@/components/PolicyPage";
import { site } from "@/lib/site";

export const metadata = {
  title: "Terms & Conditions",
  alternates: { canonical: "/terms-and-conditions" },
  description:
    "Terms and conditions for using caffia.in and buying Caffia products, operated by Caffia Foods Corporation Pvt. Ltd., Mumbai.",
};

// Client-supplied terms
const intro = [
  `This website is owned, operated and managed by ${site.legalName} The company operates under the brand name Caffia. In these Terms and Conditions, “Company”, “we”, “us” and “our” refer to ${site.legalName} and the Caffia brand. “You” and “your” refer to any person who visits, browses, accesses or uses this website, or purchases products or services through it.`,
  "We provide access to this website, its content, features, services and tools subject to your acceptance of these Terms and Conditions, our Privacy Policy and any other policies published on the website.",
  "By accessing, browsing or making a purchase through this website, you agree to be bound by these Terms and Conditions and all policies incorporated by reference. These terms apply to all website users, including visitors, customers, merchants and other users. Please read them carefully before using the website. If you do not agree, please do not access or use the website or place an order.",
  "We may revise, update or replace any part of these Terms and Conditions by publishing the updated version on this website. You are responsible for reviewing this page periodically. Your continued use of the website after changes are posted constitutes your acceptance of the revised terms.",
];

const sections: PolicySection[] = [
  {
    title: "1. General conditions",
    points: [
      "Any personal information you provide through this website is governed by our Privacy Policy.",
      "These Terms and Conditions are governed by the applicable laws of India, including, where relevant, the Indian Contract Act, 1872, the Information Technology Act, 2000, and other applicable laws and regulations.",
      "You may not reproduce, duplicate, copy, sell, resell or otherwise exploit any part of the website, its services or its content without our prior written consent.",
      "Headings are included for convenience only and do not affect the interpretation of these Terms and Conditions.",
      "Where required for technical, operational or service-related purposes, information may be shared with third parties in a non-identifiable and appropriately protected form, subject to our Privacy Policy and applicable law.",
    ],
  },
  {
    title: "2. Online store terms",
    points: [
      "By using this website, you confirm that you are at least the age of majority in your state or territory of residence, or that you are the age of majority and have consented to a minor dependent using the website under your supervision.",
      "You must not use our products or services for any unlawful or unauthorised purpose. You must not, while using the website or its services, violate any applicable law, including intellectual property laws, or introduce viruses, malware or other harmful code.",
      "We may suspend or terminate access to our services if you breach these Terms and Conditions.",
    ],
  },
  {
    title: "3. Changes to services and prices",
    paragraphs: [
      "Product prices and service charges may change without prior notice. We may modify, suspend or discontinue any service, product, feature or part of the website at any time. To the extent permitted by applicable law, we are not liable to you or any third party for such changes, price revisions, suspensions or discontinuations.",
    ],
  },
  {
    title: "4. Accuracy and timeliness of information",
    points: [
      "The information on this website is provided for general information purposes. Although we aim to keep it accurate and up to date, we do not warrant that all information is complete, accurate or current. You should verify important information through appropriate primary sources before relying on it. Any reliance on website content is at your own discretion.",
      "The website may contain historical information, which is provided for reference only and may no longer be current. We may change website content at any time and are not obliged to update every item of information. You are responsible for checking the website for updates.",
    ],
  },
  {
    title: "5. Billing and account information",
    points: [
      "We reserve the right to refuse, limit or cancel any order at our discretion, subject to applicable law. Restrictions may apply to orders placed under the same customer account, payment method or billing or shipping address. If we change or cancel an order, we will make reasonable efforts to notify you using the contact details provided at checkout. We may restrict orders that appear, in our reasonable judgment, to be placed by dealers, resellers or distributors. Please also review our Privacy Policy.",
      "You agree to provide current, complete and accurate purchase and account information for all transactions made through our store. You must promptly update your account details, including your email address and payment information, so that we can process transactions and contact you when necessary. We are not responsible for issues arising from incorrect or incomplete information supplied by you.",
    ],
  },
  {
    title: "6. Products and services",
    points: [
      "Some products or services may be available exclusively online and may be offered in limited quantities. Returns and exchanges, where applicable, are governed by our Return and Refund Policy.",
      "We make reasonable efforts to display product images and colours as accurately as possible. However, the appearance of a product may vary depending on your device, screen or display settings.",
      "We may, subject to applicable law, limit sales to particular persons, regions or jurisdictions and may limit the quantities of products or services offered. Product descriptions, availability and prices may be changed at our discretion without prior notice. We may also discontinue products.",
      "To the extent permitted by applicable law, we do not guarantee that products, services, information or other materials purchased or obtained through the website will meet every individual expectation.",
    ],
  },
  {
    title: "7. Third-party content, links and tools",
    points: [
      "Certain content, products or services available through our website may include materials supplied by third parties.",
      "Our website may contain links to third-party websites or services that are not owned, operated or controlled by us. We do not control or guarantee the accuracy, content, policies or practices of those third parties.",
      "To the extent permitted by applicable law, we are not responsible for loss or damage arising from your use of, or transactions with, third-party websites, products or services. Please review the relevant third party’s terms and policies before entering into any transaction. Questions or complaints about third-party products or services should be directed to the relevant third party.",
      "We may provide access to third-party tools that we do not operate, monitor or control. Such tools are made available on an “as is” and “as available” basis, without warranties or endorsements from us, to the extent permitted by law.",
      "Your use of optional third-party tools is at your own discretion and risk. You should review and accept the terms imposed by the relevant third-party provider before using those tools.",
      "Any new services, features, tools or resources introduced through the website will also be subject to these Terms and Conditions, unless stated otherwise.",
    ],
  },
  {
    title: "8. Errors and inaccuracies",
    points: [
      "Information on the website or in our services may occasionally contain typographical errors or inaccuracies relating to product descriptions, pricing, promotions, shipping charges, delivery estimates or availability.",
      "We reserve the right to correct errors, update information or cancel affected orders if any information on the website or a related page is inaccurate. Where appropriate, we will notify affected customers.",
      "Except where required by law, we are not obliged to update or clarify information on the website, including pricing information. A displayed update or refresh date should not be taken as confirmation that all website information has been revised.",
    ],
  },
  {
    title: "9. User feedback and comments",
    points: [
      "If you submit content to us at our request, such as contest entries, or voluntarily send ideas, suggestions, proposals, plans or other materials, you grant us permission to use, reproduce, edit, publish, translate and distribute that content in any medium, without restriction, subject to applicable law. We are not obliged to keep such submissions confidential, pay compensation for them or respond to them, unless agreed otherwise in writing.",
      "We may, but are not obliged to, monitor, edit or remove content that we consider unlawful, offensive, threatening, defamatory, obscene, objectionable or in violation of intellectual property rights or these Terms and Conditions.",
      "You must ensure that your comments do not violate the rights of any third party, including copyright, trademark, privacy or other proprietary rights. Comments must not contain unlawful, abusive or obscene material, malware or other harmful code. You must not use a false email address, impersonate another person or mislead us or third parties about the origin of a submission. You are responsible for the comments and information you submit. We are not responsible for comments posted by you or other users, to the extent permitted by law.",
    ],
  },
  {
    title: "10. Prohibited uses",
    paragraphs: ["In addition to other restrictions in these Terms and Conditions, you must not use the website or its content:"],
    points: [
      "for any unlawful purpose;",
      "to encourage or assist others in carrying out unlawful acts;",
      "to violate any applicable international, national, state or local law or regulation;",
      "to infringe our intellectual property rights or the intellectual property rights of others;",
      "to harass, abuse, insult, harm, defame, intimidate or discriminate against any person on any legally protected ground;",
      "to submit false or misleading information;",
      "to collect or track the personal information of others without lawful authority;",
      "to transmit spam, phishing messages, malware or other harmful material, or to scrape or crawl the website without authorisation;",
      "for any obscene or otherwise unlawful purpose; or",
      "to interfere with or circumvent the security features of the website, related websites or the internet.",
      "We may suspend or terminate your access to the services if you engage in a prohibited use, subject to applicable law.",
    ],
  },
  {
    title: "11. Personal information",
    paragraphs: [
      "Personal information submitted through the store or for billing and transaction purposes is handled in accordance with our Privacy Policy. Please refer to that policy for further details.",
    ],
  },
  {
    title: "12. Limitation of liability",
    points: [
      "We do not warrant that your use of our services will be uninterrupted, timely, secure or error-free, or that results obtained through the services will always be accurate or reliable. We may suspend or discontinue any part of the services from time to time.",
      "Your use of the services, and your inability to use them, is at your own risk. Except as expressly stated by us and to the extent permitted by applicable law, the services and products supplied through them are provided on an “as is” and “as available” basis, without express or implied warranties or conditions, including implied warranties of merchantability, fitness for a particular purpose, durability, title or non-infringement.",
      `To the maximum extent permitted by applicable law, ${site.legalName}, its directors, officers, employees, affiliates, agents, contractors, suppliers, service providers and licensors will not be liable for indirect, incidental, punitive, special or consequential loss or damage, including loss of profits, revenue, savings, data or replacement costs, arising from your use of the services or products, or from any related claim. Nothing in these Terms and Conditions excludes or limits liability that cannot lawfully be excluded or limited.`,
    ],
  },
  {
    title: "13. Termination",
    points: [
      "These Terms and Conditions remain effective unless terminated by you or by us. You may stop using our services at any time. Any rights, obligations or liabilities that arose before termination will continue to apply where their nature requires them to survive.",
      "If we reasonably believe that you have breached these Terms and Conditions, we may suspend or terminate your access to the services, subject to applicable law. You remain responsible for any amounts due up to the effective date of termination.",
    ],
  },
  {
    title: "14. Changes to these terms",
    points: [
      "We may update, amend or replace any part of these Terms and Conditions by publishing a revised version on our website. It is your responsibility to review the terms periodically. Your continued use of the website or services after revised terms are posted indicates your acceptance of the changes.",
      "The latest version of these Terms and Conditions will be available on this page.",
    ],
  },
  {
    title: "15. Governing law and jurisdiction",
    paragraphs: [
      "These Terms and Conditions, and any separate agreement under which we provide products or services, are governed by the laws of India. Subject to applicable law, the courts having jurisdiction in Mumbai, Maharashtra, India, will have jurisdiction over disputes arising from these terms.",
    ],
  },
  {
    title: "16. Indemnification",
    paragraphs: [
      `You agree to indemnify and hold harmless ${site.legalName}, its parent or affiliated entities (if any), partners, officers, directors, agents, contractors, licensors, service providers, subcontractors, suppliers, interns and employees from third-party claims, losses, liabilities and reasonable legal fees arising from your breach of these Terms and Conditions or your violation of any law or third-party rights, to the extent permitted by applicable law.`,
    ],
  },
  {
    title: "17. Severability",
    paragraphs: [
      "If any provision of these Terms and Conditions is held to be unlawful, void or unenforceable, that provision will be enforced to the maximum extent permitted by law or severed to the extent necessary. The remaining provisions will continue in full force and effect.",
    ],
  },
  {
    title: "18. Entire agreement",
    points: [
      "Our failure to exercise or enforce any right or provision of these Terms and Conditions does not constitute a waiver of that right or provision.",
      "These Terms and Conditions, together with the policies and operating rules published on the website, constitute the entire agreement between you and us regarding your use of the website and services. They supersede any prior or contemporaneous agreements, communications and proposals, whether oral or written, relating to the same subject matter.",
      "Any ambiguity in the interpretation of these Terms and Conditions will not, by itself, be interpreted against either party.",
    ],
  },
  {
    title: "19. Contact information",
    paragraphs: [`Company: ${site.legalName}`, "Brand: Caffia", `Email: ${site.email}`, `Phone / WhatsApp: ${site.phoneDisplay}`],
  },
];

export default function TermsPage() {
  return <PolicyPage title="Terms & Conditions" path="/terms-and-conditions" intro={intro} sections={sections} />;
}
