-- Migration 0002 : site internet public, précision de la position, source des données.
-- location_precision = 'approximate' quand seule la ville/le quartier est connu
-- (ex. églises de maison dont l'adresse est communiquée sur demande).

ALTER TABLE churches ADD COLUMN website TEXT
  CHECK (website IS NULL OR website LIKE 'https://%' OR website LIKE 'http://%');

ALTER TABLE churches ADD COLUMN location_precision TEXT NOT NULL DEFAULT 'exact'
  CHECK (location_precision IN ('exact', 'approximate'));

-- Origine de l'information (usage interne, non exposée publiquement)
ALTER TABLE churches ADD COLUMN source_url TEXT;
