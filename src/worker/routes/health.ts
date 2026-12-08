import { Hono } from "hono";
import type { HealthResponse } from "@shared/types";
import type { AppEnv } from "../types";

export const health = new Hono<AppEnv>();

// GET /api/health — vérifie que l'API et la base D1 répondent.
health.get("/", async (c) => {
  let database: HealthResponse["database"] = "ok";
  try {
    await c.env.DB.prepare("SELECT 1").first();
  } catch {
    database = "error";
  }
  const body: HealthResponse = {
    status: database === "ok" ? "ok" : "degraded",
    app: "cmci-world-map",
    version: "0.1.0",
    database,
    timestamp: new Date().toISOString(),
  };
  return c.json(body, database === "ok" ? 200 : 503);
});
