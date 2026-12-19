import { unstable_rethrow } from "next/navigation";

export type PublicReview = {
  id: number;
  name: string;
  rating: number;
  text: string;
  verified: boolean;
  createdAt: string;
};

/** Approved reviews only. `data` is the latest few; `count` and `average` cover all of them. */
export type ReviewSummary = { data: PublicReview[]; count: number; average: number };

export const NO_REVIEWS: ReviewSummary = { data: [], count: 0, average: 0 };

// Reviews are extra content: if the API is down or older than this feature, the page still renders
export async function getReviews(productId: number): Promise<ReviewSummary> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/reviews/product/${productId}`, { cache: "no-store" });
    if (!res.ok) throw new Error(`Failed to fetch reviews: ${res.status}`);
    const body = await res.json();
    return body?.count > 0 && Array.isArray(body.data) ? body : NO_REVIEWS;
  } catch (error) {
    unstable_rethrow(error);
    console.error("[getReviews]", error);
    return NO_REVIEWS;
  }
}
