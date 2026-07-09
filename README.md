# WebTrack — Analytics interne

Outil d'analytics 100% interne pour suivre le parcours des visiteurs sur vos sites.

## Stack

- **Next.js 14** (App Router) + TypeScript
- **Tailwind CSS** — thème sombre noir/violet (`#7C6FF0`)
- **SQLite** en local / **PostgreSQL** (Railway) en prod + **Prisma**
- **Vercel** pour le déploiement

## Démarrage rapide

```bash
npm install
cp .env.example .env
npx prisma db push --force-reset   # première install ou changement de schema
npm run db:seed
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000).

## Architecture des données

Deux flux distincts :

1. **Tracking client** — `track.js` envoie pageviews + events vers `POST /api/collect`
2. **Revenue S2S** — le backend marchand appelle `POST /api/revenue` avec la clé API `wt_live_xxx`

Reliés par `visitorId` via `window.webtrack.getVisitorId()`.

## Script de tracking

```html
<script defer data-site="TRACKING_KEY" src="https://votre-domaine.vercel.app/track.js"></script>
```

```js
// Event custom
window.webtrack.event('signup', { plan: 'pro' });

// Récupérer le visitorId pour le checkout backend
const visitorId = window.webtrack.getVisitorId();
```

## Revenue (server-to-server)

```bash
curl -X POST https://votre-domaine.vercel.app/api/revenue \
  -H "Authorization: Bearer wt_live_xxx" \
  -H "Content-Type: application/json" \
  -d '{"visitorId":"v_xxx","type":"purchase","name":"Purchase","amountCents":4999,"currency":"EUR"}'
```

## Pages

| Route | Description |
|-------|-------------|
| `/` | Landing page |
| `/dashboard` | Métriques + graph traffic/revenue |
| `/visitor/[id]` | Profil visiteur + parcours |
| `/funnel` | Entonnoir configurable (SVG) |
| `/realtime` | Globe Cobe + activité live |
| `/settings` | Gestion des sites + snippets |

## API

- `POST /api/collect` — collecte events (public, CORS)
- `POST /api/revenue` — revenue S2S (Bearer apiKey)
- `GET /api/dashboard?siteId=&range=today|7d|30d`
- `GET /api/visitors?siteId=&sort=recent|revenue`
- `GET /api/visitors/:id?siteId=`
- `GET /api/funnel?siteId=&steps=/,pricing&range=`
- `GET /api/realtime?siteId=`
- `GET/POST /api/sites`

## Géolocalisation (optionnel)

Placer `GeoLite2-City.mmdb` dans `data/` pour activer MaxMind en local.
Télécharger : [MaxMind GeoLite2](https://dev.maxmind.com/geoip/geolite2-free-geolocation-data)

## Déploiement Vercel

1. Connecter le repo GitHub à Vercel
2. `DATABASE_URL` → PostgreSQL Railway
3. `npx prisma db push && npm run db:seed`

## Dépôt

[github.com/milodolv/WebTrack](https://github.com/milodolv/WebTrack.git)
