# Migrations D1

Chaque fichier `NNNN_description.sql` est appliqué une seule fois, dans l'ordre.
Ne jamais modifier une migration déjà appliquée : en créer une nouvelle.

- `0001_initial_schema.sql` : countries, cities, churches, service_hours, users,
  user_roles, admin_churches, activity_logs (clés étrangères, index, contraintes).
- `0002_church_website_precision.sql` : site internet, précision de la position
  (exacte / approximative), source des données.

Appliquer en local :  `npm run db:migrate:local`
Appliquer en production (après validation) : `npm run db:migrate:remote`
