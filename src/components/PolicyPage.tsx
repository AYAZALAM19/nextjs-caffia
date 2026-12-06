import { ChevronRight } from "lucide-react";
import Breadcrumb from "@/components/layout/Breadcrumb";
import { site } from "@/lib/site";

export type PolicySection = {
  title: string;
  paragraphs?: string[];
  points?: string[];
};

export default function PolicyPage({
  title,
  path,
  intro,
  sections,
}: {
  title: string;
  path: string;
  intro: string[];
  sections: PolicySection[];
}) {
  return (
    <div className="page-container pb-20 pt-6">
      <Breadcrumb separator={<ChevronRight size={14} />} items={[{ label: title, href: path }]} />

      <div className="mx-auto mt-8 max-w-3xl">
        <h1 className="font-heading text-4xl text-espresso md:text-5xl">{title}</h1>
        {intro.map((text) => (
          <p key={text} className="mt-4 leading-relaxed text-roast">{text}</p>
        ))}

        <div className="mt-10 space-y-10">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="mb-3 font-heading text-2xl text-espresso">{section.title}</h2>
              {section.paragraphs?.map((text) => (
                <p key={text} className="mb-3 leading-relaxed text-gray-700">{text}</p>
              ))}
              {section.points ? (
                <ul className="list-disc space-y-2 pl-5 leading-relaxed text-gray-700">
                  {section.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
        </div>

        <p className="mt-12 rounded-2xl border border-latte bg-white/60 p-5 text-gray-700">
          For assistance, email{" "}
          <a href={`mailto:${site.email}`} className="font-semibold text-caffia underline">{site.email}</a> or call /
          WhatsApp{" "}
          <a href={site.phoneHref} className="font-semibold text-caffia underline">{site.phoneDisplay}</a>.
        </p>
      </div>
    </div>
  );
}
