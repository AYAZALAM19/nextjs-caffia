import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import Breadcrumb from "@/components/layout/Breadcrumb";
import HeroBanner from "@/components/HeroBanner";
import SectionHeading from "@/components/landing/SectionHeading";

export const metadata = {
  title: { absolute: "About Caffia | Premium Instant Coffee from India" },
  alternates: { canonical: "/about" },
  description:
    "Meet Caffia, an Indian premium instant coffee brand making French Vanilla, Turkish Hazelnut and Classic coffee for home and office.",
};

// The brand's own introduction, as supplied by the client
const brandNote = [
  "We’re CAFFIA, and we believe some of life's best moments begin with a good cup of coffee.",
  "For us, coffee isn't just about taste; it's about those little breaks, late-night conversations, fresh beginnings and moments we wish could last a little longer.",
  "That's why we bring you rich, delicious and indulgent instant coffee in flavours you'll love – Classic, Vanilla and Turkish Hazelnut.",
  "We're here to add a little warmth, happiness and flavour to your everyday moments. So, pour yourself a cup and make yourself at home.",
];

export default function AboutPage() {
  return (
    <>
      <div className="page-container pt-6">
        <Breadcrumb separator={<ChevronRight size={14} />} capitalizeLinks />
      </div>

      <HeroBanner
        title="The Caffia Story"
        img="/assets/images/home-banner/top-view-coffee-with-copy-space.jpg"
        description="Rich, delicious instant coffee for your little breaks, late-night conversations and fresh beginnings."
        subTitle="About Caffia"
      />

      {/* Intro */}
      <section className="page-container grid items-center gap-12 py-16 md:py-24 lg:grid-cols-2 lg:gap-20">
        <div>
          <SectionHeading
            align="left"
            eyebrow="Hey, Coffee Fam!"
            title="Who we are"
          />
          <div className="mt-6 space-y-4 text-base leading-relaxed text-roast md:text-lg">
            {brandNote.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        </div>

        <div className="relative">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem]">
            <Image
              src="/assets/images/about_banner1.webp"
              alt="Ripe coffee cherries on the branch"
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section className="page-container pb-16 md:pb-24">
        <h2 className="font-heading text-3xl text-espresso md:text-4xl">What makes our coffee different</h2>
        <ul className="mt-6 max-w-3xl list-disc space-y-3 pl-5 text-base leading-relaxed text-roast md:text-lg">
          <li>Rich, indulgent instant coffee in flavours you will love: Classic, Vanilla and Turkish Hazelnut.</li>
          <li>Cafe-style coffee at home, hot or cold, ready in seconds.</li>
          <li>Made for the little breaks, late-night conversations and fresh beginnings of your day.</li>
        </ul>
      </section>

      {/* TODO(client): "Who started Caffia" section (H2) once the founder story is confirmed. */}

      {/* CTA */}
      <section className="page-container pb-16 md:pb-24">
        <div className="relative overflow-hidden rounded-[2rem] bg-caffia px-6 py-14 text-center md:py-20">
          <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-caramel/25 blur-3xl" />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="font-heading text-3xl text-cream md:text-5xl">Ready to experience Caffia?</h2>
            <p className="mt-4 text-crema/80 md:text-lg">
              Brew Your Ambition. Pour yourself a cup and make yourself at home.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/product"
                className="group inline-flex items-center gap-2 rounded-full bg-cream px-7 py-3.5 text-sm font-semibold text-caffia transition-colors hover:bg-white"
              >
                Shop online
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-cream/40 px-7 py-3.5 text-sm font-semibold text-cream transition-colors hover:border-cream hover:bg-cream/10"
              >
                Contact us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
