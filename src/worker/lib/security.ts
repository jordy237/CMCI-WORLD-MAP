import type { MiddlewareHandler } from "hono";

/** En-têtes de sécurité appliqués à toutes les réponses de l'API. */
export const securityHeaders: MiddlewareHandler = async (c, next) => {
  await next();
  c.header("X-Content-Type-Options", "nosniff");
  c.header("X-Frame-Options", "DENY");
  c.header("Referrer-Policy", "strict-origin-when-cross-origin");
  // Par défaut aucune mise en cache ; les routes publiques peuvent l'autoriser explicitement.
  if (!c.res.headers.has("Cache-Control")) c.header("Cache-Control", "no-store");
};
