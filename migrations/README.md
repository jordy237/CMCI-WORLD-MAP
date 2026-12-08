# Migrations D1

Les migrations SQL (`0001_*.sql`, `0002_*.sql`, …) seront ajoutées en **phase 4** :
countries, cities, churches, service_hours, users, user_roles, admin_churches, activity_logs.

Appliquer en local :  `npm run db:migrate:local`
Appliquer en production (après validation) : `npm run db:migrate:remote`
