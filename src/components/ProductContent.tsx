import type { ProductContent as Content } from "@/lib/product-seo";

// Long-form product copy (taste, recipes, ingredients, FAQ). Renders only the parts that exist.
export default function ProductContent({ name, content }: { name: string; content?: Content }) {
  if (!content || !(content.taste || content.howToMake?.length || content.ingredients?.length || content.faq?.length)) {
    return null;
  }

  return (
    <section className="page-container my-12 space-y-10 lg:max-w-4xl">
      {content.taste && (
        <div>
          <h2 className="mb-3 font-serif text-2xl font-semibold">How {name} tastes</h2>
          <p className="leading-relaxed text-gray-700">{content.taste}</p>
        </div>
      )}

      {content.howToMake?.length ? (
        <div>
          <h2 className="mb-4 font-serif text-2xl font-semibold">How to make {name}</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {content.howToMake.map((recipe) => (
              <div key={recipe.title} className="rounded-2xl border bg-white/60 p-5">
                <h3 className="mb-2 font-semibold">{recipe.title}</h3>
                <ol className="list-decimal space-y-1 pl-5 text-gray-700">
                  {recipe.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {content.ingredients?.length ? (
        <div>
          <h2 className="mb-3 font-serif text-2xl font-semibold">Ingredients</h2>
          <ul className="list-disc space-y-1 pl-5 text-gray-700">
            {content.ingredients.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {content.faq?.length ? (
        <div>
          <h2 className="mb-3 font-serif text-2xl font-semibold">Frequently asked questions</h2>
          <div className="divide-y rounded-2xl border bg-white/60">
            {content.faq.map((f) => (
              <details key={f.q} className="group p-5">
                <summary className="cursor-pointer font-medium">{f.q}</summary>
                <p className="mt-2 leading-relaxed text-gray-700">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
