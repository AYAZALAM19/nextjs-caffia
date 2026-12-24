import ReviewForm from "@/components/ReviewForm";
import ReviewFocus from "@/components/ReviewFocus";
import type { ReviewSummary } from "@/lib/reviews";

const stars = (n: number) => "★".repeat(n) + "☆".repeat(5 - n);
const date = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

// What is shown here is exactly what the Product JSON-LD claims (approved reviews only)
export default function ProductReviews({ productId, reviews }: { productId: number; reviews: ReviewSummary }) {
  return (
    <section className="page-container my-12 lg:max-w-4xl" aria-labelledby="reviews-heading">
      <h2 id="reviews-heading" className="mb-4 font-heading text-2xl text-espresso md:text-3xl">Customer reviews</h2>
      {reviews.count === 0 ? (
        <p className="mb-6 text-roast">No reviews yet. Tried this coffee? Tell others what you think.</p>
      ) : (
        <>
          <p className="mb-4 text-roast">
            <span className="font-semibold text-espresso">{reviews.average.toFixed(1)} out of 5</span> from {reviews.count}{" "}
            {reviews.count === 1 ? "review" : "reviews"}
          </p>
          <ul className="mb-8 divide-y divide-latte rounded-2xl border border-latte bg-white/60">
            {reviews.data.map((r) => (
              <li key={r.id} className="p-5">
                <p className="text-caffia" role="img" aria-label={`Rated ${r.rating} of 5`}>{stars(r.rating)}</p>
                <p className="mt-1 whitespace-pre-line leading-relaxed text-gray-700">{r.text}</p>
                <p className="mt-2 text-sm text-roast">
                  <span className="font-semibold text-espresso">{r.name}</span> · {date(r.createdAt)}
                  {r.verified && <span className="ml-2 rounded-full border border-latte px-2 py-0.5 text-xs">Verified buyer</span>}
                </p>
              </li>
            ))}
          </ul>
        </>
      )}
      <div id="write-review" className="scroll-mt-24">
        <ReviewForm productId={productId} />
      </div>
      <ReviewFocus />
    </section>
  );
}
