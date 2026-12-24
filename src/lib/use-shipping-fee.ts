"use client";

import { useEffect, useState } from "react";
import { SHIPPING_FEE } from "@/lib/shipping";
import { normalizeShippingConfig } from "@/lib/shipping-config";

let cached: number | null = null;

// The shipping charge from the backend's single setting; the known flat fee until it answers
export function useShippingFee() {
  const [fee, setFee] = useState(cached ?? SHIPPING_FEE);
  useEffect(() => {
    if (cached !== null) return;
    fetch("/api/shipping")
      .then((r) => r.json())
      .then((body) => {
        cached = normalizeShippingConfig(body).fee;
        setFee(cached);
      })
      .catch(() => {});
  }, []);
  return fee;
}
