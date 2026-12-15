// Primary image first, then every additional image — deduped, blanks removed.
export function galleryImages(primary: string | null | undefined, images: (string | null | undefined)[] | undefined): string[] {
  const seen = new Set<string>();
  for (const src of [primary, ...(images ?? [])]) {
    const s = typeof src === "string" ? src.trim() : "";
    if (s) seen.add(s);
  }
  return [...seen];
}
