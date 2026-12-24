// Pack cards link to ?review=1 (plus utm_ tags): the product page then scrolls to the review form.
export const wantsReviewForm = (search: string) => new URLSearchParams(search).get("review") === "1";
