import type { PublicChurch } from "@shared/types";

/** Minuscules, sans accents ni ponctuation : « Valenciennes » = « valenciennes ». */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function haystack(ch: PublicChurch): string {
  return normalize(
    [ch.name, ch.city, ch.region, ch.country.name, ch.country.code, ch.postalCode, ch.address, ch.description]
      .filter(Boolean)
      .join(" "),
  );
}

export type Filters = { query: string; country: string; city: string };

/** Filtre local : chaque mot saisi doit apparaître dans la fiche. */
export function filterChurches(churches: PublicChurch[], { query, country, city }: Filters): PublicChurch[] {
  const words = normalize(query).split(" ").filter(Boolean);
  return churches.filter((ch) => {
    if (country && ch.country.code !== country) return false;
    if (city && ch.city !== city) return false;
    if (!words.length) return true;
    const text = haystack(ch);
    return words.every((w) => text.includes(w));
  });
}
