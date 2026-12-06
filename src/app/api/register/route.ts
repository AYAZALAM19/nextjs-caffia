import { NextResponse } from "next/server";

// Registration goes through our own server instead of the browser calling the backend directly,
// so it keeps working whatever the backend's CORS settings are (they blocked caffia.in once).
export async function POST(req: Request) {
  try {
    const { name, email, number, password } = await req.json();

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // The backend calls it "phone"; the form calls it "number"
      body: JSON.stringify({ name, email, phone: number, password }),
    });

    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    console.error("[register]", error);
    return NextResponse.json({ message: "Could not reach the server. Please try again in a moment." }, { status: 502 });
  }
}
