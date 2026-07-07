# WebTrack — Analytics interne

Outil d'analytics 100% interne pour suivre le parcours des visiteurs sur vos sites (RedPulse, RenoveAI, etc.).

## Stack

- **Next.js 14** (App Router) + TypeScript
- **Tailwind CSS** — thème sombre noir/bleu
- **PostgreSQL** (Railway) + **Prisma**
- **Vercel** pour le déploiement

## Démarrage rapide

```bash
# Installer les dépendances
npm install

# Configurer la base de données
cp .env.example .env
# Éditer DATABASE_URL avec votre PostgreSQL Railway

# Pousser le schema et seed
npm run db:push
npm run db:seed

# Lancer en dev
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000).

**Login par défaut** (seed) : `admin@webtrack.local` / `webtrack2024`

## Script de tracking

Ajoutez sur chaque site connecté :

```html
<script src="https://votre-domaine.vercel.app/track.js?site=TRACKING_ID" defer></script>
```

Le `TRACKING_ID` est généré dans **Settings** du dashboard.

### Events custom

```js
// Event custom
window.webtrack.track('signup', { plan: 'pro' });

// Attacher un revenu à la session
window.webtrack.identify(49.99);
```

## Pages

| Route | Description |
|-------|-------------|
| `/` | Landing page |
| `/login` | Auth admin |
| `/dashboard` | Métriques + sessions récentes |
| `/visitor/[id]` | Profil visiteur + parcours détaillé |
| `/funnel` | Entonnoir configurable |
| `/realtime` | Carte mondiale + activité live |
| `/settings` | Gestion des sites + snippets |

## API

- `POST /api/collect?site=TRACKING_ID` — collecte events (public, CORS)
- `GET /api/dashboard` — métriques dashboard
- `GET /api/sessions` — sessions récentes
- `GET /api/visitor/:id` — détail visiteur
- `GET /api/funnel` — calcul funnel
- `GET /api/realtime` — sessions actives 30min
- `GET/POST /api/sites` — gestion sites (auth requise)

## Déploiement Vercel

1. Connecter le repo GitHub à Vercel
2. Ajouter `DATABASE_URL` et `AUTH_SECRET` dans les env vars
3. `npm run db:push && npm run db:seed` depuis votre machine ou CI

## Dépôt

[github.com/milodolv/WebTrack](https://github.com/milodolv/WebTrack)
