# CMCI WORLD MAP

Plateforme internationale pour localiser les églises et assemblées de la CMCI partout dans le monde.
Accès public sans inscription, espace d'administration sécurisé.

## Stack

| Couche        | Technologies                                                     |
| ------------- | ---------------------------------------------------------------- |
| Frontend      | React 19, TypeScript, Vite, Tailwind CSS v4, shadcn/ui, Lucide   |
| Cartographie  | Leaflet, OpenStreetMap                                           |
| Backend       | Cloudflare Workers (API REST avec Hono), validation Zod          |
| Base          | Cloudflare D1 (SQLite)                                           |
| Déploiement   | GitHub → Cloudflare Workers (Wrangler)                           |

Un seul Worker sert à la fois l'API (`/api/*`) et le frontend (fichiers statiques).
Les deux restent séparés dans le code : `src/client` (navigateur) et `src/worker` (serveur).

## Arborescence

```
CMCI-WORLD-MAP/
├── index.html                 Point d'entrée HTML
├── public/                    Fichiers statiques (favicon…)
├── migrations/                Migrations SQL D1
├── seeds/                     Données des assemblées (churches.json) + SQL généré
├── scripts/                   Outils (génération du fichier SQL des données)
├── docs/                      Documentation (feuille de route)
├── src/
│   ├── client/                FRONTEND (React)
│   │   ├── main.tsx, App.tsx  Démarrage + routes (/, /admin, 404)
│   │   ├── index.css          Thème (vert profond / blanc / gris clair)
│   │   ├── components/ui/     Composants shadcn/ui
│   │   ├── components/layout/ En-tête, mise en page
│   │   ├── components/map/    Carte Leaflet
│   │   ├── pages/             Pages
│   │   ├── i18n/              Traductions (fr, anglais prévu)
│   │   └── lib/               Utilitaires
│   ├── worker/                BACKEND (Cloudflare Worker)
│   │   ├── index.ts           Routeur API /api/*
│   │   ├── routes/            Endpoints (health…)
│   │   ├── lib/               Sécurité, utilitaires
│   │   └── worker-configuration.d.ts  Types générés (npm run cf-typegen)
│   └── shared/                Types partagés client ↔ API
├── wrangler.jsonc             Configuration Cloudflare (Worker, D1, assets)
├── vite.config.ts             Configuration Vite
├── components.json            Configuration shadcn/ui
└── tsconfig*.json             TypeScript (client / worker / outils séparés)
```

## Démarrer en local (Windows, macOS, Linux)

Prérequis : Node.js 24 LTS (minimum 22.22). Vérifier avec `node -v`.

```bash
npm install
npm run dev
```

Première fois (ou après une nouvelle migration), préparer la base locale :

```bash
npm run db:migrate:local
npm run db:seed:local
```

Puis ouvrir http://localhost:5173

- `/` : carte mondiale
- `/admin` : espace administrateur (protégé en phase 7)
- `/api/health` : état de l'API et de la base D1 locale

## Scripts

| Commande                    | Rôle                                                  |
| --------------------------- | ----------------------------------------------------- |
| `npm run dev`               | Serveur local (frontend + API + D1 locale)            |
| `npm run build`             | Vérification TypeScript + build de production         |
| `npm run preview`           | Build puis aperçu dans le runtime Cloudflare local    |
| `npm run typecheck`         | Vérification TypeScript seule                         |
| `npm run cf-typegen`        | Régénère les types après modification de wrangler.jsonc |
| `npm run db:migrate:local`  | Applique les migrations sur la base locale            |
| `npm run db:seed:local`     | Charge les assemblées d'exemple dans la base locale   |
| `npm run db:reset:local`    | Vide la base locale puis migrations + données          |
| `npm run db:migrate:remote` | Applique les migrations en production (après accord) |
| `npm run deploy`            | Build + déploiement Cloudflare (après accord)         |

## Données des assemblées

La liste des assemblées est maintenue dans `seeds/churches.json` (une entrée par assemblée :
nom, pays, région, ville, adresse, coordonnées, contacts publics, horaires, source).
`npm run db:seed:local` régénère `seeds/local-seed.sql` puis le charge dans la base locale
(sans doublons : relançable à volonté).

- `precision: "approximate"` : seule la ville ou le quartier est connu (ex. églises de maison
  dont l'adresse est communiquée sur demande). La carte l'indique à l'utilisateur.
- `source` : page d'où provient l'information (usage interne, jamais exposée par l'API).
- Seuls les contacts publiés par les assemblées elles-mêmes sont renseignés.

## API publique (lecture seule)

| Route                                       | Rôle                                         |
| ------------------------------------------- | -------------------------------------------- |
| `GET /api/health`                           | État de l'API et de la base                  |
| `GET /api/churches?country=FR&city=Toulouse` | Assemblées actives (filtres facultatifs)     |
| `GET /api/churches/filters`                 | Pays et villes disposant d'assemblées        |
| `GET /api/churches/nearby?lat=..&lng=..`     | Assemblées les plus proches (distance en km) |
| `GET /api/churches/:slug`                   | Fiche complète avec horaires                 |

Seuls les contacts marqués comme publics (`show_phone`, `show_email`…) sont renvoyés.
Les assemblées inactives ne sont jamais exposées.

## Sécurité

- Aucun secret dans le dépôt : `.dev.vars` (local) est ignoré par Git ; en production, utiliser `npx wrangler secret put NOM`.
- En-têtes de sécurité sur toutes les réponses de l'API.
- Authentification, sessions et rôles : phase 7.

## Feuille de route

Voir [docs/ROADMAP.md](docs/ROADMAP.md).
