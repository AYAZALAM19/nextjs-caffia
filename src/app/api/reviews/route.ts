import { NextResponse } from "next/server";

// Goes through our own server (not browser -> backend) so CORS can't block it
export async function POST(req: Request) {
  try {
    const { productId, name, rating, text, website } = await req.json();
    // Hidden field that people never see: only bots fill it. Answer as if it worked.
    if (website) return NextResponse.json({ ok: true }, { status: 201 });

    // Only these fields are forwarded; approval is decided in the admin
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, name, rating, text }),
    });
    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    console.error("[reviews]", error);
    return NextResponse.json({ message: "Could not reach the server. Please try again in a moment." }, { status: 502 });
  }
}
