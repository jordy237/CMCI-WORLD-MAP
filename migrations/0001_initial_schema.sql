-- CMCI WORLD MAP — Schéma initial
-- Migration 0001 : pays, villes, assemblées, horaires, utilisateurs, rôles,
-- affectations des administrateurs locaux, journal d'activité.
-- Dates au format ISO 8601 UTC (TEXT), générées par SQLite.

PRAGMA foreign_keys = ON;

-- ---------------------------------------------------------------------------
-- Pays
-- ---------------------------------------------------------------------------
CREATE TABLE countries (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  iso_code    TEXT    NOT NULL UNIQUE CHECK (length(iso_code) = 2 AND iso_code = upper(iso_code)),
  name_fr     TEXT    NOT NULL CHECK (length(trim(name_fr)) > 0),
  name_en     TEXT,
  created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

-- ---------------------------------------------------------------------------
-- Villes (rattachées à un pays, avec leur région)
-- ---------------------------------------------------------------------------
CREATE TABLE cities (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  country_id  INTEGER NOT NULL REFERENCES countries (id) ON DELETE RESTRICT,
  name        TEXT    NOT NULL CHECK (length(trim(name)) > 0),
  region      TEXT,
  created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  UNIQUE (country_id, name, region)
);
CREATE INDEX idx_cities_country ON cities (country_id);

-- ---------------------------------------------------------------------------
-- Utilisateurs (administrateurs) — mots de passe uniquement hachés
-- ---------------------------------------------------------------------------
CREATE TABLE users (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  email               TEXT    NOT NULL UNIQUE COLLATE NOCASE CHECK (instr(email, '@') > 1),
  password_hash       TEXT    NOT NULL CHECK (length(password_hash) >= 32),
  display_name        TEXT    NOT NULL CHECK (length(trim(display_name)) > 0),
  is_active           INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  failed_login_count  INTEGER NOT NULL DEFAULT 0 CHECK (failed_login_count >= 0),
  locked_until        TEXT,
  last_login_at       TEXT,
  created_at          TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at          TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

-- ---------------------------------------------------------------------------
-- Rôles : super_admin (tout) ou local_admin (assemblées attribuées)
-- ---------------------------------------------------------------------------
CREATE TABLE user_roles (
  user_id     INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  role        TEXT    NOT NULL CHECK (role IN ('super_admin', 'local_admin')),
  created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  PRIMARY KEY (user_id, role)
);

-- ---------------------------------------------------------------------------
-- Assemblées
-- Les champs show_* indiquent les contacts autorisés à être publics
-- (par défaut : non publics).
-- ---------------------------------------------------------------------------
CREATE TABLE churches (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  slug           TEXT    NOT NULL UNIQUE CHECK (slug GLOB '[a-z0-9]*' AND slug NOT GLOB '*[^a-z0-9-]*'),
  name           TEXT    NOT NULL CHECK (length(trim(name)) > 0),
  city_id        INTEGER NOT NULL REFERENCES cities (id) ON DELETE RESTRICT,
  address        TEXT,
  postal_code    TEXT,
  latitude       REAL    NOT NULL CHECK (latitude BETWEEN -90 AND 90),
  longitude      REAL    NOT NULL CHECK (longitude BETWEEN -180 AND 180),
  leader_name    TEXT,
  phone          TEXT,
  whatsapp       TEXT,
  email          TEXT    CHECK (email IS NULL OR instr(email, '@') > 1),
  description    TEXT,
  is_active      INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  show_leader    INTEGER NOT NULL DEFAULT 0 CHECK (show_leader IN (0, 1)),
  show_phone     INTEGER NOT NULL DEFAULT 0 CHECK (show_phone IN (0, 1)),
  show_whatsapp  INTEGER NOT NULL DEFAULT 0 CHECK (show_whatsapp IN (0, 1)),
  show_email     INTEGER NOT NULL DEFAULT 0 CHECK (show_email IN (0, 1)),
  created_by     INTEGER REFERENCES users (id) ON DELETE SET NULL,
  updated_by     INTEGER REFERENCES users (id) ON DELETE SET NULL,
  created_at     TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at     TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX idx_churches_city      ON churches (city_id);
CREATE INDEX idx_churches_active    ON churches (is_active);
CREATE INDEX idx_churches_name      ON churches (name COLLATE NOCASE);
CREATE INDEX idx_churches_location  ON churches (latitude, longitude);
CREATE INDEX idx_churches_updated   ON churches (updated_at);

-- ---------------------------------------------------------------------------
-- Horaires des cultes et réunions
-- day_of_week : 1 = lundi … 7 = dimanche (ISO 8601)
-- ---------------------------------------------------------------------------
CREATE TABLE service_hours (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  church_id    INTEGER NOT NULL REFERENCES churches (id) ON DELETE CASCADE,
  day_of_week  INTEGER NOT NULL CHECK (day_of_week BETWEEN 1 AND 7),
  start_time   TEXT    NOT NULL CHECK (start_time GLOB '[0-2][0-9]:[0-5][0-9]'),
  end_time     TEXT    CHECK (end_time IS NULL OR end_time GLOB '[0-2][0-9]:[0-5][0-9]'),
  label        TEXT    NOT NULL CHECK (length(trim(label)) > 0),
  sort_order   INTEGER NOT NULL DEFAULT 0,
  created_at   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX idx_service_hours_church ON service_hours (church_id, day_of_week, start_time);

-- ---------------------------------------------------------------------------
-- Assemblées attribuées aux administrateurs locaux
-- ---------------------------------------------------------------------------
CREATE TABLE admin_churches (
  user_id     INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  church_id   INTEGER NOT NULL REFERENCES churches (id) ON DELETE CASCADE,
  created_by  INTEGER REFERENCES users (id) ON DELETE SET NULL,
  created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  PRIMARY KEY (user_id, church_id)
);
CREATE INDEX idx_admin_churches_church ON admin_churches (church_id);

-- ---------------------------------------------------------------------------
-- Journal des opérations (historique)
-- ---------------------------------------------------------------------------
CREATE TABLE activity_logs (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id      INTEGER REFERENCES users (id) ON DELETE SET NULL,
  action       TEXT    NOT NULL CHECK (length(action) > 0),
  entity_type  TEXT    NOT NULL,
  entity_id    INTEGER,
  details      TEXT    CHECK (details IS NULL OR json_valid(details)),
  ip_address   TEXT,
  created_at   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX idx_activity_logs_created ON activity_logs (created_at DESC);
CREATE INDEX idx_activity_logs_entity  ON activity_logs (entity_type, entity_id);
CREATE INDEX idx_activity_logs_user    ON activity_logs (user_id);
