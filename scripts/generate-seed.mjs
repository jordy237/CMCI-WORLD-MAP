// Génère seeds/local-seed.sql à partir de seeds/churches.json.
// Usage : node scripts/generate-seed.mjs
// Le fichier SQL produit est idempotent (relançable sans doublons).

import { readFileSync, writeFileSync } from "node:fs";

const src = JSON.parse(readFileSync(new URL("../seeds/churches.json", import.meta.url), "utf8"));

const q = (v) => (v === null || v === undefined ? "NULL" : `'${String(v).replace(/'/g, "''")}'`);
const num = (v) => (typeof v === "number" && Number.isFinite(v) ? String(v) : "NULL");

function slugify(text) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

const errors = [];
const slugs = new Set();
const lines = [
  "-- FICHIER GÉNÉRÉ par scripts/generate-seed.mjs depuis seeds/churches.json — ne pas modifier à la main.",
  "-- Données publiques relevées en ligne (sites officiels des assemblées, annuaires, OpenStreetMap).",
  "-- Usage : npm run db:seed:local   (ne jamais exécuter en production sans validation)",
  "",
];

for (const [code, names] of Object.entries(src.countries)) {
  lines.push(`INSERT OR IGNORE INTO countries (iso_code, name_fr, name_en) VALUES (${q(code)}, ${q(names.fr)}, ${q(names.en)});`);
}
lines.push("");

const cityKeys = new Set();
for (const c of src.churches) {
  const key = `${c.country}|${c.city}|${c.region ?? ""}`;
  if (cityKeys.has(key)) continue;
  cityKeys.add(key);
  lines.push(
    `INSERT OR IGNORE INTO cities (country_id, name, region) SELECT id, ${q(c.city)}, ${q(c.region)} FROM countries WHERE iso_code = ${q(c.country)};`,
  );
}
lines.push("");

for (const c of src.churches) {
  let slug = c.slug ?? slugify(c.name.includes(c.city) ? c.name : `${c.name} ${c.city}`);
  for (let i = 2; slugs.has(slug); i++) slug = `${slugify(c.name)}-${i}`;
  slugs.add(slug);

  if (!src.countries[c.country]) errors.push(`${c.name} : pays inconnu ${c.country}`);
  if (!(c.lat >= -90 && c.lat <= 90 && c.lng >= -180 && c.lng <= 180)) errors.push(`${c.name} : coordonnées invalides`);

  const cols = {
    slug: q(slug),
    name: q(c.name),
    address: q(c.address),
    postal_code: q(c.postalCode),
    latitude: num(c.lat),
    longitude: num(c.lng),
    phone: q(c.phone),
    whatsapp: q(c.whatsapp),
    email: q(c.email),
    website: q(c.website),
    description: q(c.description),
    location_precision: q(c.precision ?? "exact"),
    source_url: q(c.source),
    // Ces contacts sont publiés par les assemblées elles-mêmes : affichage public autorisé.
    show_phone: c.phone ? "1" : "0",
    show_whatsapp: c.whatsapp ? "1" : "0",
    show_email: c.email ? "1" : "0",
    is_active: "1",
  };
  const names = Object.keys(cols);
  const update = names.filter((n) => n !== "slug").map((n) => `${n} = excluded.${n}`);
  lines.push(
    `INSERT INTO churches (city_id, ${names.join(", ")})`,
    `SELECT ci.id, ${Object.values(cols).join(", ")}`,
    `FROM cities ci JOIN countries co ON co.id = ci.country_id`,
    `WHERE co.iso_code = ${q(c.country)} AND ci.name = ${q(c.city)} AND ci.region IS ${q(c.region)}`,
    `ON CONFLICT (slug) DO UPDATE SET city_id = excluded.city_id, ${update.join(", ")}, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now');`,
  );
  lines.push(`DELETE FROM service_hours WHERE church_id = (SELECT id FROM churches WHERE slug = ${q(slug)});`);
  (c.hours ?? []).forEach((h, i) => {
    lines.push(
      `INSERT INTO service_hours (church_id, day_of_week, start_time, end_time, label, sort_order) SELECT id, ${h.day}, ${q(h.start)}, ${q(h.end)}, ${q(h.label)}, ${i + 1} FROM churches WHERE slug = ${q(slug)};`,
    );
  });
  lines.push("");
}

if (errors.length) {
  console.error("Erreurs dans seeds/churches.json :\n" + errors.join("\n"));
  process.exit(1);
}

writeFileSync(new URL("../seeds/local-seed.sql", import.meta.url), lines.join("\n"));
console.log(`seeds/local-seed.sql généré : ${src.churches.length} assemblées, ${cityKeys.size} villes, ${Object.keys(src.countries).length} pays.`);
