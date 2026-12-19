// Sitewide brand/store facts for Google and AI engines. Everything comes from `site` (lib/site.ts),
// so the schema, the footer and the Google Business Profile can be kept identical.
import { absoluteUrl, merchantReturnPolicy, site } from "@/lib/site";

export function organizationJsonLd() {
  const sameAs = Object.values(site.social).filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@type": "Store",
    "@id": `${site.url}/#organization`,
    name: site.name,
    legalName: site.legalName,
    alternateName: site.alternateName,
    url: site.url,
    logo: { "@type": "ImageObject", url: absoluteUrl("/assets/images/caffia.png") },
    image: absoluteUrl("/assets/images/caffia.png"),
    email: site.email,
    telephone: site.phone,
    address: { "@type": "PostalAddress", ...site.address },
    // Left out until real hours are filled in
    ...(site.openingHours.length
      ? { openingHoursSpecification: site.openingHours.map((h) => ({ "@type": "OpeningHoursSpecification", ...h })) }
      : {}),
    sameAs,
    hasMerchantReturnPolicy: merchantReturnPolicy,
  };
}
