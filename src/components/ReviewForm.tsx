"use client";

import { useState, type FormEvent } from "react";

const field = "w-full rounded-lg border border-latte bg-white p-2 outline-none focus-visible:border-caffia focus-visible:ring-2 focus-visible:ring-caffia/40";

export default function ReviewForm({ productId }: { productId: number }) {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          name: form.get("name"),
          rating: Number(form.get("rating")),
          text: form.get("text"),
          website: form.get("website"),
        }),
      });
      if (!res.ok) throw new Error();
      setState("sent");
    } catch {
      setState("idle");
      setError("Your review could not be sent. Please check the fields and try again.");
    }
  }

  if (state === "sent") {
    return <p role="status" className="rounded-2xl border border-latte bg-white/60 p-5 text-espresso">Thank you. Your review will appear after we check it.</p>;
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-latte bg-white/60 p-5">
      <h3 className="font-semibold text-espresso">Write a review</h3>
      <label className="block text-sm font-semibold text-espresso">
        Your name
        <input name="name" required maxLength={60} autoComplete="name" className={`mt-1 font-normal ${field}`} />
      </label>
      <label className="block text-sm font-semibold text-espresso">
        Rating
        <select name="rating" required defaultValue="" className={`mt-1 font-normal ${field}`}>
          <option value="" disabled>Choose a rating</option>
          {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} out of 5</option>)}
        </select>
      </label>
      <label className="block text-sm font-semibold text-espresso">
        Your review
        <textarea name="text" required maxLength={2000} rows={4} className={`mt-1 font-normal ${field}`} />
      </label>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={state === "sending"} className="rounded-full bg-caffia px-6 py-3 text-sm font-semibold text-cream disabled:opacity-50">
        {state === "sending" ? "Sending…" : "Send review"}
      </button>
    </form>
  );
}
