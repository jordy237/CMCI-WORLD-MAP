import { Hono } from "hono";
import { z } from "zod";
import type { ChurchDetailResponse, ChurchListResponse, FiltersResponse, NearbyResponse } from "@shared/types";
import type { AppEnv } from "../types";
import { apiError } from "../lib/http";
import { haversineKm } from "../lib/geo";
import { getPublicChurchBySlug, getPublicFilters, listPublicChurches } from "../repositories/churches";

// API publique (lecture seule, sans authentification).
export const churches = new Hono<AppEnv>();

const PUBLIC_CACHE = "public, max-age=60";

const listQuery = z.object({
  country: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{2}$/)
    .transform((v) => v.toUpperCase())
    .optional(),
  city: z.string().trim().min(1).max(120).optional(),
});

const nearbyQuery = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

const slugParam = z.string().regex(/^[a-z0-9-]{1,120}$/);

// GET /api/churches?country=FR&city=Toulouse
churches.get("/", async (c) => {
  const parsed = listQuery.safeParse(c.req.query());
  if (!parsed.success) return apiError(c, 400, "INVALID_QUERY", "Paramètres de recherche invalides.");
  const data = await listPublicChurches(c.env.DB, parsed.data);
  c.header("Cache-Control", PUBLIC_CACHE);
  return c.json<ChurchListResponse>({ data });
});

// GET /api/churches/filters — pays et villes disposant d'assemblées actives
churches.get("/filters", async (c) => {
  const data = await getPublicFilters(c.env.DB);
  c.header("Cache-Control", PUBLIC_CACHE);
  return c.json<FiltersResponse>({ data });
});

// GET /api/churches/nearby?lat=..&lng=..&limit=10 — assemblées les plus proches
churches.get("/nearby", async (c) => {
  const parsed = nearbyQuery.safeParse(c.req.query());
  if (!parsed.success) return apiError(c, 400, "INVALID_QUERY", "Coordonnées invalides.");
  const { lat, lng, limit } = parsed.data;
  const all = await listPublicChurches(c.env.DB);
  const data = all
    .map((ch) => ({ ...ch, distanceKm: Math.round(haversineKm(lat, lng, ch.latitude, ch.longitude) * 10) / 10 }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, limit);
  // Réponse liée à la position de l'utilisateur : jamais mise en cache
  c.header("Cache-Control", "no-store");
  return c.json<NearbyResponse>({ data });
});

// GET /api/churches/:slug — fiche complète avec horaires
churches.get("/:slug", async (c) => {
  const slug = slugParam.safeParse(c.req.param("slug"));
  if (!slug.success) return apiError(c, 404, "NOT_FOUND", "Assemblée introuvable.");
  const data = await getPublicChurchBySlug(c.env.DB, slug.data);
  if (!data) return apiError(c, 404, "NOT_FOUND", "Assemblée introuvable.");
  c.header("Cache-Control", PUBLIC_CACHE);
  return c.json<ChurchDetailResponse>({ data });
});
