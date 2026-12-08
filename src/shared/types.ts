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
