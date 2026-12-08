// Types partagés entre le frontend et l'API (aucun code d'exécution ici).

export type HealthResponse = {
  status: "ok" | "degraded";
  app: "cmci-world-map";
  version: string;
  database: "ok" | "error";
  timestamp: string;
};

export type ApiError = {
  error: { code: string; message: string };
};

/** Horaire d'un culte ou d'une réunion. dayOfWeek : 1 = lundi … 7 = dimanche. */
export type ServiceHour = {
  dayOfWeek: number;
  startTime: string;
  endTime: string | null;
  label: string;
};

/** Assemblée telle qu'exposée publiquement (seuls les contacts autorisés). */
export type PublicChurch = {
  slug: string;
  name: string;
  country: { code: string; name: string };
  region: string | null;
  city: string;
  address: string | null;
  postalCode: string | null;
  latitude: number;
  longitude: number;
  leaderName: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  description: string | null;
  website: string | null;
  /** "approximate" : seule la ville ou le quartier est connu. */
  locationPrecision: "exact" | "approximate";
};

export type PublicChurchDetail = PublicChurch & { serviceHours: ServiceHour[] };

export type NearbyChurch = PublicChurch & { distanceKm: number };

export type ChurchListResponse = { data: PublicChurch[] };
export type ChurchDetailResponse = { data: PublicChurchDetail };
export type NearbyResponse = { data: NearbyChurch[] };

export type FiltersResponse = {
  data: {
    countries: { code: string; name: string; count: number }[];
    cities: { countryCode: string; region: string | null; name: string; count: number }[];
  };
};
