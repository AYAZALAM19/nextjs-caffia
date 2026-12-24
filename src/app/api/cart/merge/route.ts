import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

// Guest cart -> the logged-in customer's cart. Only { items: [{ variantId, quantity }] } is forwarded.
export async function POST(request: Request) {
  try {
    const token = (await getToken({ req: request as any })) as any;
    if (!token?.accessToken) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { items } = await request.json();
    const clean = (Array.isArray(items) ? items : [])
      .map((i: any) => ({ variantId: Number(i?.variantId), quantity: Number(i?.quantity) }))
      .filter((i: any) => Number.isInteger(i.variantId) && i.variantId > 0 && Number.isInteger(i.quantity) && i.quantity > 0);
    if (!clean.length) return NextResponse.json({ error: "Nothing to merge" }, { status: 400 });

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/cart/merge`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token.accessToken}` },
      body: JSON.stringify({ items: clean }),
    });
    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    console.error("Error merging cart:", error);
    return NextResponse.json({ error: "Failed to merge cart" }, { status: 500 });
  }
}
