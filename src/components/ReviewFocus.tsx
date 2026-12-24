"use client";

import { useEffect } from "react";
import { wantsReviewForm } from "@/lib/review-link";

// Pack cards link here with ?review=1: scroll to the review form and put the cursor in it
export default function ReviewFocus() {
  useEffect(() => {
    if (!wantsReviewForm(window.location.search)) return;
    const box = document.getElementById("write-review");
    if (!box) return;
    box.scrollIntoView({ behavior: "smooth", block: "start" });
    box.querySelector<HTMLElement>("input[name=name]")?.focus({ preventScroll: true });
  }, []);
  return null;
}
