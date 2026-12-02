import { unstable_rethrow } from "next/navigation";

export type Banner = {
  id: number;
  title: string;
  subtitle: string | null;
  description: string | null;
  imageUrl: string;
  mobileImageUrl: string | null;
  linkUrl: string | null;
  buttonText: string | null;
  showText: boolean;
  position: number;
};

// Active banners for a placement, already sorted by position (1 = first) by the API.
// Returns [] on any failure so the page can fall back to its static hero.
export async function getBanners(placement = "home"): Promise<Banner[]> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/banners?placement=${encodeURIComponent(placement)}`,
      { cache: "no-store" }
    );
    if (!res.ok) throw new Error(`Failed to fetch banners: ${res.status}`);
    const payload = (await res.json()) as { data?: Banner[] };
    return Array.isArray(payload.data) ? payload.data : [];
  } catch (error) {
    unstable_rethrow(error);
    console.error("[getBanners]", error);
    return [];
  }
}
