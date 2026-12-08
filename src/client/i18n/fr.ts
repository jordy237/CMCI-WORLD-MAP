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
    searchPlaceholder: "Ville, pays, nom…",
    searchLabel: "Rechercher une assemblée",
    clearSearch: "Effacer la recherche",
    aroundMe: "Autour de moi",
    locating: "Localisation…",
    allCountries: "Tous les pays",
    allCities: "Toutes les villes",
    countryLabel: "Pays",
    cityLabel: "Ville",
    resetFilters: "Réinitialiser",
    results: (n: number) => (n <= 1 ? `${n} assemblée` : `${n} assemblées`),
    nearestTitle: "Les plus proches de vous",
    closeNearby: "Fermer",
    noResults: "Aucune assemblée ne correspond à votre recherche.",
    loading: "Chargement des assemblées…",
    loadError: "Impossible de charger les assemblées. Vérifiez votre connexion.",
    retry: "Réessayer",
    geoDenied: "Localisation refusée. Autorisez-la dans votre navigateur pour voir les assemblées proches.",
    geoUnavailable: "Votre position n'a pas pu être déterminée.",
    geoUnsupported: "La géolocalisation n'est pas disponible sur cet appareil.",
    youAreHere: "Vous êtes ici",
    showList: "Voir la liste",
    hideList: "Masquer la liste",
  },
  church: {
    back: "Retour à la liste",
    address: "Adresse",
    schedule: "Horaires des cultes et réunions",
    noSchedule: "Horaires non communiqués.",
    contact: "Contact",
    leader: "Responsable",
    call: "Appeler",
    whatsapp: "WhatsApp",
    email: "Email",
    directions: "Itinéraire",
    website: "Site web",
    approximate:
      "Position approximative : l'adresse exacte n'est pas publiée. Contactez l'assemblée avant de vous déplacer.",
    approximateShort: "Position approximative",
    notFound: "Cette assemblée est introuvable ou n'est plus active.",
    away: (km: number) => (km < 1 ? `à ${Math.round(km * 1000)} m` : `à ${km.toLocaleString("fr-FR")} km`),
  },
  days: ["", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"],
  admin: {
    title: "Espace administrateur",
    protectedNotice: "Cet espace sera protégé par authentification (phase 7).",
  },
  notFound: {
    title: "Page introuvable",
    back: "Retour à la carte",
  },
};

/** Structure de traduction : toute nouvelle langue doit respecter cette forme. */
export type Messages = typeof fr;
