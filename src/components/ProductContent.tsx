import Link from "next/link";
import Faq from "@/components/Faq";
import { displayName } from "@/lib/product-names";
import { sanitizeHtml } from "@/lib/sanitize";
import type { ProductContent as Content } from "@/lib/product-seo";
import type { ProductDetailsResponse } from "@/lib/types/product";
import { posts } from "@/lib/blog";

// Rows of the "Product details" table, in display order. Keys are matched ignoring case,
// spaces, dashes and underscores, so cups_per_pack and cupsPerPack both work.
const DETAIL_ROWS: [string, string][] = [
  ["weight", "Weight"],
  ["type", "Type"],
  ["roast", "Roast"],
  ["ingredients", "Ingredients"],
  ["cupsperpack", "Cups per pack"],
  ["shelflife", "Shelf life"],
  ["storage", "Storage"],
];
const norm = (key: string) => key.toLowerCase().replace(/[\s_-]/g, "");

function detailRows(product: ProductDetailsResponse, fallback?: Record<string, string>) {
  const given = new Map(Object.entries(product.details ?? {}).map(([k, v]) => [norm(k), (v ?? "").toString().trim()]));
  // The admin's value wins; the repo fallback only fills what is empty
  for (const [k, v] of Object.entries(fallback ?? {})) if (!given.get(norm(k))) given.set(norm(k), v);
  // Weight comes from the real variants unless the details column says otherwise
  if (!given.get("weight")) {
    const weights = product.variants.filter((v) => v.isActive).map((v) => `${v.weightGrams}g`);
    if (weights.length) given.set("weight", weights.join(", "));
  }
  return DETAIL_ROWS.map(([key, label]) => [label, given.get(key)] as const).filter(([, value]) => value);
}

const lines = (text?: string | null) => (text ?? "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

export default function ProductContent({ product, content }: { product: ProductDetailsResponse; content?: Content }) {
  const name = displayName(product.slug ?? "", product.name);
  const fallbackRecipe = (title: string) => content?.howToMake?.find((r) => r.title.toLowerCase().includes(title))?.steps ?? [];
  const hot = lines(product.howToHot).length ? lines(product.howToHot) : fallbackRecipe("hot");
  const cold = lines(product.howToCold).length ? lines(product.howToCold) : fallbackRecipe("cold");
  const rows = detailRows(product, content?.details);
  const aboutSource = product.aboutHtml?.trim() ? product.aboutHtml : content?.aboutHtml;
  const about = aboutSource?.trim() ? sanitizeHtml(aboutSource) : null;
  const description = product.description?.trim();
  const baseFaqs = (product.faqs?.length ? product.faqs : content?.faq) ?? [];
  const asked = new Set(baseFaqs.filter((f) => f.a?.trim()).map((f) => f.q.trim().toLowerCase()));
  const faqs = [...baseFaqs, ...(content?.extraFaqs ?? []).filter((f) => !asked.has(f.q.toLowerCase()))];
  // Besides the recipe post linked above
  const guides = posts.filter((post) => content?.guides?.includes(post.slug));

  return (
    <>
      {(about || description) && (
        <section className="page-container my-12 lg:max-w-4xl">
          <h2 className="mb-3 font-heading text-2xl text-espresso md:text-3xl">About {name}</h2>
          {about ? (
            <div className="space-y-3 leading-relaxed text-gray-700" dangerouslySetInnerHTML={{ __html: about }} />
          ) : (
            <p className="leading-relaxed text-gray-700">{description}</p>
          )}
        </section>
      )}

      {(hot.length > 0 || cold.length > 0) && (
        <section className="page-container my-12 lg:max-w-4xl">
          <h2 className="mb-4 font-heading text-2xl text-espresso md:text-3xl">How to make {name}</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {[
              ["Hot coffee", hot],
              ["Cold coffee", cold],
            ].map(([title, steps]) =>
              (steps as string[]).length ? (
                <div key={title as string} className="rounded-2xl border border-latte bg-white/60 p-5">
                  <h3 className="mb-2 font-semibold text-espresso">{title as string}</h3>
                  <ol className="list-decimal space-y-1 pl-5 text-gray-700">
                    {(steps as string[]).map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </div>
              ) : null
            )}
          </div>
        </section>
      )}

      {content?.recipe && (
        <p className="page-container -mt-6 mb-12 leading-relaxed text-roast lg:max-w-4xl">
          {content.recipe.lead}{" "}
          <Link href={content.recipe.href} className="font-semibold text-caffia underline underline-offset-2 hover:text-caffia-dark">
            {content.recipe.label}
          </Link>
          .
        </p>
      )}

      {rows.length > 0 && (
        <section className="page-container my-12 lg:max-w-4xl">
          <h2 className="mb-4 font-heading text-2xl text-espresso md:text-3xl">Product details</h2>
          <table className="w-full overflow-hidden rounded-2xl border border-latte text-left text-sm md:text-base">
            <tbody className="divide-y divide-latte">
              {rows.map(([label, value]) => (
                <tr key={label} className="bg-white/60">
                  <th scope="row" className="w-1/3 p-4 font-semibold text-espresso">{label}</th>
                  <td className="p-4 text-gray-700">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <Faq title={`${name} FAQs`} items={faqs} />

      {guides.length > 0 && (
        <nav className="page-container my-12 lg:max-w-4xl" aria-labelledby="guides-heading">
          <h2 id="guides-heading" className="mb-3 font-heading text-2xl text-espresso md:text-3xl">Related guides</h2>
          <ul className="list-disc space-y-2 pl-5">
            {guides.map((post) => (
              <li key={post.slug}>
                <Link href={`/blog/${post.slug}`} className="text-caffia underline underline-offset-2 hover:text-caffia-dark">
                  {post.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </>
  );
}
