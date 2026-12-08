import type { PublicChurch, ServiceHour } from "@shared/types";

// Accès aux données des assemblées publiques.
// Toutes les requêtes utilisent des paramètres liés (protection contre les injections SQL)
// et ne renvoient que les assemblées actives.

type ChurchRow = {
  id: number;
  slug: string;
  name: string;
  country_code: string;
  country_name: string;
  region: string | null;
  city: string;
  address: string | null;
  postal_code: string | null;
  latitude: number;
  longitude: number;
  leader_name: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  description: string | null;
  website: string | null;
  location_precision: "exact" | "approximate";
  show_leader: number;
  show_phone: number;
  show_whatsapp: number;
  show_email: number;
};

const PUBLIC_SELECT = `
  SELECT ch.id, ch.slug, ch.name, co.iso_code AS country_code, co.name_fr AS country_name,
         ci.region, ci.name AS city, ch.address, ch.postal_code, ch.latitude, ch.longitude,
         ch.leader_name, ch.phone, ch.whatsapp, ch.email, ch.description, ch.website, ch.location_precision,
         ch.show_leader, ch.show_phone, ch.show_whatsapp, ch.show_email
  FROM churches ch
  JOIN cities ci    ON ci.id = ch.city_id
  JOIN countries co ON co.id = ci.country_id
  WHERE ch.is_active = 1`;

/** Ne conserve que les contacts explicitement autorisés à être publics. */
function toPublic(row: ChurchRow): PublicChurch {
  return {
    slug: row.slug,
    name: row.name,
    country: { code: row.country_code, name: row.country_name },
    region: row.region,
    city: row.city,
    address: row.address,
    postalCode: row.postal_code,
    latitude: row.latitude,
    longitude: row.longitude,
    leaderName: row.show_leader ? row.leader_name : null,
    phone: row.show_phone ? row.phone : null,
    whatsapp: row.show_whatsapp ? row.whatsapp : null,
    email: row.show_email ? row.email : null,
    description: row.description,
    website: row.website,
    locationPrecision: row.location_precision,
  };
}

export type ChurchFilters = { country?: string; city?: string };

export async function listPublicChurches(db: D1Database, filters: ChurchFilters = {}): Promise<PublicChurch[]> {
  const where: string[] = [];
  const params: unknown[] = [];
  if (filters.country) {
    where.push("co.iso_code = ?");
    params.push(filters.country);
  }
  if (filters.city) {
    where.push("ci.name = ? COLLATE NOCASE");
    params.push(filters.city);
  }
  const sql = `${PUBLIC_SELECT}${where.length ? ` AND ${where.join(" AND ")}` : ""} ORDER BY co.name_fr, ci.name, ch.name LIMIT 5000`;
  const { results } = await db.prepare(sql).bind(...params).all<ChurchRow>();
  return results.map(toPublic);
}

export async function getPublicChurchBySlug(db: D1Database, slug: string) {
  const row = await db.prepare(`${PUBLIC_SELECT} AND ch.slug = ?`).bind(slug).first<ChurchRow>();
  if (!row) return null;
  const { results } = await db
    .prepare(
      `SELECT day_of_week, start_time, end_time, label FROM service_hours
       WHERE church_id = ? ORDER BY day_of_week, sort_order, start_time`,
    )
    .bind(row.id)
    .all<{ day_of_week: number; start_time: string; end_time: string | null; label: string }>();
  const serviceHours: ServiceHour[] = results.map((h) => ({
    dayOfWeek: h.day_of_week,
    startTime: h.start_time,
    endTime: h.end_time,
    label: h.label,
  }));
  return { ...toPublic(row), serviceHours };
}

export async function getPublicFilters(db: D1Database) {
  const [countries, cities] = await db.batch([
    db.prepare(
      `SELECT co.iso_code AS code, co.name_fr AS name, COUNT(ch.id) AS count
       FROM countries co JOIN cities ci ON ci.country_id = co.id
       JOIN churches ch ON ch.city_id = ci.id AND ch.is_active = 1
       GROUP BY co.id ORDER BY co.name_fr`,
    ),
    db.prepare(
      `SELECT co.iso_code AS countryCode, ci.region, ci.name, COUNT(ch.id) AS count
       FROM cities ci JOIN countries co ON co.id = ci.country_id
       JOIN churches ch ON ch.city_id = ci.id AND ch.is_active = 1
       GROUP BY ci.id ORDER BY ci.name`,
    ),
  ]);
  return {
    countries: countries.results as { code: string; name: string; count: number }[],
    cities: cities.results as { countryCode: string; region: string | null; name: string; count: number }[],
  };
}
