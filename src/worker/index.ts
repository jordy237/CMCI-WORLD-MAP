import { Hono } from "hono";
import type { ApiError } from "@shared/types";
import type { AppEnv } from "./types";
import { securityHeaders } from "./lib/security";
import { health } from "./routes/health";
import { churches } from "./routes/churches";

// Point d'entrée du Worker : API REST sous /api/*.
// Les autres URL sont servies par les fichiers statiques (frontend React).
const app = new Hono<AppEnv>().basePath("/api");

app.use("*", securityHeaders);

app.route("/health", health);
app.route("/churches", churches);

app.notFound((c) =>
  c.json<ApiError>({ error: { code: "NOT_FOUND", message: "Ressource introuvable." } }, 404),
);

app.onError((err, c) => {
  console.error("Erreur API :", err);
  return c.json<ApiError>(
    { error: { code: "INTERNAL_ERROR", message: "Une erreur interne est survenue." } },
    500,
  );
});

export default app satisfies ExportedHandler<Env>;
