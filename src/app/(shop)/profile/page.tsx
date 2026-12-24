"use client";

import React, { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Check, Loader2, Pencil } from "lucide-react";

type Message = { type: "success" | "error"; text: string };

function Field({ id, label, hint, children }: { id: string; label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-gray-800">{label}</label>
      {children}
      {hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
    </div>
  );
}

export default function ProfilePage() {
  const { data: session } = useSession();
  const user = (session?.user as any) || {};

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);

  useEffect(() => {
    if (isEditing) return;
    setName(user.name || "");
    setEmail(user.email || "");
    setPhone(user.phone || "");
  }, [user.name, user.email, user.phone, isEditing]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "error", text: data.message || data.error || "Could not save your details. Please try again." });
      } else {
        setMessage({ type: "success", text: "Your details are saved." });
        setIsEditing(false);
      }
    } catch {
      setMessage({ type: "error", text: "Something went wrong. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setName(user.name || "");
    setEmail(user.email || "");
    setPhone(user.phone || "");
    setIsEditing(false);
    setMessage(null);
  };

  const input = `w-full rounded-xl border px-4 py-3 text-base outline-none transition-colors ${
    isEditing ? "border-gray-300 bg-white text-gray-900 focus:border-caffia focus:ring-2 focus:ring-caffia/15" : "border-gray-100 bg-gray-50 text-gray-700"
  }`;

  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-8">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl text-gray-900">Personal details</h2>
          <p className="mt-1 text-sm text-gray-500">We use these to send order updates and for delivery.</p>
        </div>
        {!isEditing && (
          <button
            type="button"
            onClick={() => { setIsEditing(true); setMessage(null); }}
            className="inline-flex flex-shrink-0 items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-800 transition-colors hover:border-caffia hover:text-caffia"
          >
            <Pencil size={15} /> Edit
          </button>
        )}
      </div>

      {message && (
        <div
          role={message.type === "error" ? "alert" : "status"}
          className={`mb-5 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium ${
            message.type === "success" ? "border-green-200 bg-green-50 text-green-700" : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {message.type === "success" && <Check size={16} />} {message.text}
        </div>
      )}

      <form onSubmit={handleSave} className="grid gap-5 md:grid-cols-2">
        <Field id="name" label="Full name">
          <input id="name" type="text" autoComplete="name" readOnly={!isEditing} required value={name} onChange={(e) => setName(e.target.value)} className={input} />
        </Field>
        <Field id="email" label="Email address" hint={isEditing ? "Order receipts are sent here." : undefined}>
          <input id="email" type="email" autoComplete="email" readOnly={!isEditing} required value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
        </Field>
        <Field id="phone" label="Mobile number" hint={isEditing ? "10-digit number. The delivery partner may call it." : undefined}>
          <input
            id="phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            readOnly={!isEditing}
            value={phone}
            placeholder={isEditing ? "10-digit mobile number" : "Not added yet"}
            onChange={(e) => setPhone(e.target.value)}
            className={input}
          />
        </Field>

        {isEditing && (
          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row md:col-span-2">
            <button
              type="button"
              onClick={handleCancel}
              disabled={loading}
              className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-caffia px-6 py-3 text-sm font-semibold text-white hover:bg-caffia-dark disabled:opacity-60"
            >
              {loading && <Loader2 size={16} className="animate-spin" />} {loading ? "Saving..." : "Save changes"}
            </button>
          </div>
        )}
      </form>
    </section>
  );
}
