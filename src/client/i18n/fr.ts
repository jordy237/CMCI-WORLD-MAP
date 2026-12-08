// Textes de l'interface en français (langue principale).
export const fr = {
  app: {
    name: "CMCI WORLD MAP",
    tagline: "Trouvez une assemblée de la CMCI partout dans le monde",
  },
  nav: {
    map: "Carte",
    admin: "Administration",
  },
  home: {
    searchPlaceholder: "Rechercher un pays, une ville ou une assemblée…",
    aroundMe: "Autour de moi",
    comingSoon: "Disponible prochainement",
  },
  admin: {
    title: "Espace administrateur",
    protectedNotice: "Cet espace sera protégé par authentification (phase 7).",
  },
  notFound: {
    title: "Page introuvable",
    back: "Retour à la carte",
  },
} as const;

/** Structure de traduction : toute nouvelle langue doit respecter cette forme. */
type DeepString<T> = { [K in keyof T]: T[K] extends string ? string : DeepString<T[K]> };
export type Messages = DeepString<typeof fr>;
