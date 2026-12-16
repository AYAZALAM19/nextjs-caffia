import { Fraunces, Manrope } from "next/font/google";
import { MessageCircleMore } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Toaster } from "@/components/ui/sonner";
import BottomNav from "@/components/layout/BottomNav";
import Providers from "./providers";
import "./globals.css";
import type { Metadata } from "next";
import { GoogleAnalytics } from "@next/third-parties/google";
import Clarity from "@/components/analytics/Clarity";
import InternalTraffic from "@/components/analytics/InternalTraffic";
import JsonLd from "@/components/seo/JsonLd";
import { site, absoluteUrl, merchantReturnPolicy } from "@/lib/site";

// Serif for headings — gives the roastery / premium feel
const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

// Clean sans for body text and UI
const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.title,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  keywords: [
    "instant coffee",
    "flavoured instant coffee",
    "hazelnut coffee",
    "french vanilla coffee",
    "arabica coffee India",
    "buy coffee online India",
  ],
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-icon.png",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: site.url,
    siteName: site.name,
    title: site.title,
    description: site.description,
    images: [{ url: site.ogImage, width: 2060, height: 720, alt: "Caffia Coffee premium instant coffee range" }],
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
    images: [site.ogImage],
  },
};

// Brand facts for Google and AI engines (knowledge panel, citations)
const organizationJsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${site.url}/#organization`,
    name: site.name,
    legalName: site.legalName,
    alternateName: site.alternateName,
    url: site.url,
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl("/assets/images/caffia.png"),
    },
    image: absoluteUrl("/assets/images/caffia.png"),
    email: site.email,
    telephone: site.phone,
    address: { "@type": "PostalAddress", ...site.address },
    sameAs: Object.values(site.social).filter(Boolean),
    hasMerchantReturnPolicy: merchantReturnPolicy,
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${site.url}/#website`,
    name: site.name,
    alternateName: site.alternateName,
    url: site.url,
    publisher: { "@id": `${site.url}/#organization` },
  },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${manrope.variable}`}>
      <body className="min-h-screen bg-cream text-espresso">
        {/* Before GA so that internal visits are marked from the first page_view */}
        <InternalTraffic />
        <JsonLd data={organizationJsonLd} />
        <Providers>
          <Header />
          <main>{children}</main>
          <a
            href={site.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with us on WhatsApp"
            className="fixed bottom-20 right-4 z-50 md:bottom-5 md:right-5 grid h-12 w-12 place-items-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/20 transition-transform duration-300 hover:scale-110"
          >
            <MessageCircleMore className="h-6 w-6" />
          </a>
          <Toaster richColors closeButton position="top-center" />
          <Footer />
          {/* Room for the phone bottom bar so it never covers the footer */}
          <div className="h-16 md:hidden" aria-hidden="true" />
          <BottomNav />
        </Providers>
        <Clarity />
      </body>
      {/* GA4 — only loads when NEXT_PUBLIC_GA_ID (e.g. G-XXXXXXXXXX) is set for the environment */}
      {process.env.NEXT_PUBLIC_GA_ID && <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />}
    </html>
  );
}
