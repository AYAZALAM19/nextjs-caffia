import { NextResponse } from "next/server";
import { normalizeShippingConfig } from "@/lib/shipping-config";

// The backend's shipping setting, or the known flat fee while the backend has no such endpoint
export async function GET() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/config/shipping`, { next: { revalidate: 300 } });
    return NextResponse.json(normalizeShippingConfig(res.ok ? await res.json() : null));
  } catch {
    return NextResponse.json(normalizeShippingConfig(null));
  }
}
