# PFE — Plateforme de Gestion d'Entreprise (Desktop + IA)

Application desktop de gestion d'entreprise : **GED** (documents), **tâches/projets**,
**ressources humaines**, **tableau de bord**, avec une couche **IA** (analyse de documents,
génération de contenu, aide à la décision).

## Architecture (monorepo)

```
apps/
  desktop/   Coque Electron (fenêtre native, packaging .exe)
  web/       Interface React + TypeScript + Vite + Tailwind
  api/       API Node.js + Express + Prisma
packages/
  shared/    Types TypeScript partagés (rôles, DTOs)
```

Flux : **Electron** affiche le **React**, qui appelle l'**API Express**, qui parle à **PostgreSQL** via **Prisma**.

## Stack

React · TypeScript · Vite · Tailwind CSS · Electron · Node.js · Express · Prisma · PostgreSQL · JWT/RBAC · IA (Gemini/Ollama)

## Prérequis

- Node.js ≥ 20 (testé sur Node 24)
- Une base PostgreSQL : **Neon** (cloud gratuit, https://neon.tech) en dev, puis PostgreSQL local plus tard.

## Installation

```bash
npm install
```

### Configuration de la base de données

1. Créer une base gratuite sur https://neon.tech et copier l'URL de connexion.
2. Copier le modèle d'environnement puis renseigner `DATABASE_URL` :
   ```bash
   cp apps/api/.env.example apps/api/.env
   ```
3. Générer le client Prisma, appliquer la migration, et créer les données initiales :
   ```bash
   npm run db:generate
   npm run db:migrate
   npm run db:seed
   ```
   Compte admin créé par le seed : `admin@pfe.local` / `admin123`.

## Lancer en développement

```bash
npm run dev
```
Démarre en parallèle : l'API (http://localhost:4000), le frontend Vite (http://localhost:5173),
puis la fenêtre Electron (qui attend que Vite soit prêt).

| Service | Commande seule | URL |
|---|---|---|
| API | `npm run dev:api` | http://localhost:4000/health |
| Web | `npm run dev:web` | http://localhost:5173 |
| Desktop | `npm run dev:desktop` | fenêtre Electron |

## Scripts base de données

| Commande | Effet |
|---|---|
| `npm run db:generate` | Génère le client Prisma |
| `npm run db:migrate` | Crée/applique les migrations |
| `npm run db:seed` | Insère rôles + admin |
| `npm run db:studio` | Ouvre Prisma Studio (exploration BDD) |

## Comprendre Electron en 3 concepts

1. **Processus principal** (`apps/desktop/src/main.ts`) — crée la fenêtre, charge l'app React.
2. **Preload** (`apps/desktop/src/preload.ts`) — pont sécurisé exposé en `window.desktop`.
3. **IPC** — la fenêtre (React) peut appeler le processus principal (`app:info`).

## Feuille de route

Voir le plan détaillé du projet (phases 0 → 8). Phase actuelle : **0 — socle technique**.
