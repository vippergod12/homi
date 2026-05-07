const PLACEHOLDER =
  "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1600&q=80";

export function imageOrPlaceholder(src: string | null | undefined): string {
  if (!src) return PLACEHOLDER;
  const trimmed = src.trim();
  if (!trimmed) return PLACEHOLDER;
  return trimmed;
}

export function pickHero(
  hero: string | null | undefined,
  images: string[] | null | undefined
): string {
  if (hero && hero.trim()) return hero.trim();
  if (images && images.length > 0 && images[0]) return images[0];
  return PLACEHOLDER;
}
