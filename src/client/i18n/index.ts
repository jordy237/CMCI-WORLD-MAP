import { fr, type Messages } from "./fr";

// Architecture prête pour l'anglais : ajouter `en.ts` (type Messages) puis l'enregistrer ici.
export type Locale = "fr";

const dictionaries: Record<Locale, Messages> = { fr };

export const DEFAULT_LOCALE: Locale = "fr";

export function useT(locale: Locale = DEFAULT_LOCALE): Messages {
  return dictionaries[locale];
}
