# PrestigeOS

> **The operating system for premium hospitality.**

PrestigeOS est un SaaS de gestion conçu pour les conciergeries et opérateurs de locations saisonnières. Il centralise logements, réservations et indicateurs d'activité dans une interface premium responsive.

![Status](https://img.shields.io/badge/status-MVP%20demo%20ready-c6a66f)
![Frontend](https://img.shields.io/badge/frontend-React%20%2B%20TypeScript-61dafb)
![Backend](https://img.shields.io/badge/backend-Node.js-43853d)
![Database](https://img.shields.io/badge/database-PostgreSQL-336791)
![CI](https://github.com/Yvi-Beks/PrestigeOS/actions/workflows/ci.yml/badge.svg?branch=feat/prestigeos-mvp-foundation)

## Produit

Un espace de travail pour les équipes de conciergerie :
- Dashboard avec indicateurs calculés à partir des réservations.
- Gestion du portefeuille : adresses, capacités, tarifs et logements actifs.
- Gestion des séjours : voyageurs, dates, prix calculé, statuts et prévention des doubles réservations.
- Authentification par e-mail, mots de passe hachés et sessions JWT.
- Données isolées par compte utilisateur.
- Interface adaptative desktop et mobile, direction artistique bleu nuit et or.

## Stack & architecture

| Couche | Technologies |
|---|---|
| Frontend | React 18, TypeScript, Vite, Lucide |
| API | Node.js, Express 4, TypeScript |
| Base de données | PostgreSQL 16 |
| ORM | Prisma |
| Authentification | JWT, bcryptjs |
| Validation | Zod |
| CI / déploiement | GitHub Actions, Render, Vercel |

```text
PrestigeOS/
├── apps/
│   ├── api/
│   │   ├── prisma/
│   │   │   ├── migrations/
│   │   │   ├── schema.prisma
│   │   │   └── seed.ts
│   │   ├── scripts/smoke-test.mjs
│   │   └── src/
│   │       ├── middleware/auth.ts
│   │       ├── routes/
│   │       └── server.ts
│   └── web/src/
│       ├── App.tsx
│       └── styles.css
├── .github/workflows/ci.yml
├── render.yaml
├── vercel.json
└── package.json
```

## Démarrage local

Prérequis : Node.js 20+, npm et Docker.

```bash
git clone https://github.com/Yvi-Beks/PrestigeOS.git
cd PrestigeOS
git checkout feat/prestigeos-mvp-foundation
npm install
cp .env.example .env
docker compose up -d db
npm run db:generate
npm run db:migrate:deploy
npm run dev
```

Interface : http://localhost:5173  
API : http://localhost:4000/api/health

## Données de démonstration

Le jeu de données est entièrement fictif et peut être recréé sans doublons.

```bash
# Dans .env, définir DEMO_SEED=true et DEMO_PASSWORD
# avec un mot de passe réservé à la démonstration (12 caractères minimum).
npm run db:seed
```

Le compte créé utilise `DEMO_EMAIL` (par défaut `demo@prestigeos.app`). Ne jamais réutiliser le mot de passe de démonstration sur un compte personnel ou en production. Le bouton d'accès rapide sur l'écran de connexion n'apparaît que si `VITE_DEMO_EMAIL` et `VITE_DEMO_PASSWORD` sont renseignés lors du build frontend ; ces identifiants sont alors publics par conception.

## Déploiement de démonstration

Le dépôt inclut les blueprints nécessaires :
- **API + PostgreSQL** : connecter le dépôt à Render et appliquer `render.yaml`.
- **Frontend** : importer le dépôt dans Vercel avec le fichier `vercel.json`.

Configuration à appliquer :
1. Dans Render, activer temporairement `DEMO_SEED=true`, renseigner `DEMO_EMAIL` et `DEMO_PASSWORD` (12 caractères minimum) avec un compte dédié à la démo, puis exécuter `npm run db:seed` une seule fois depuis le shell du service après le premier déploiement. Repasser ensuite `DEMO_SEED=false`.
2. Dans Vercel, configurer `VITE_API_URL=https://<URL-API-RENDER>/api`, `VITE_DEMO_EMAIL` et `VITE_DEMO_PASSWORD` avec les identifiants publics du compte démo, puis redéployer.
3. Pour un environnement autre que la démo, remplacer `WEB_ORIGIN=*` dans Render par le domaine exact du frontend et désactiver les identifiants de démo.

Les domaines d'hébergement sont attribués par les plateformes lors de la création des services ; aucune URL de production n'est présupposée dans ce dépôt.

## API

| Méthode | Route | Description |
|---|---|---|
| GET | `/api/health` | Santé de l'API et de PostgreSQL |
| POST | `/api/auth/register` | Créer un compte |
| POST | `/api/auth/login` | Connexion |
| GET / POST | `/api/properties` | Lister / ajouter ses logements |
| DELETE | `/api/properties/:id` | Supprimer un logement sans séjour |
| GET / POST | `/api/reservations` | Lister / créer les réservations |
| PATCH | `/api/reservations/:id/status` | Modifier un statut |

Les routes métier exigent un jeton Bearer. La création d'un séjour vérifie les dates, la capacité et les chevauchements ; le prix est calculé à partir du tarif à la nuit.

## Qualité

La CI GitHub Actions démarre PostgreSQL, applique les migrations, valide le schéma Prisma, compile les deux applications, injecte des données de démonstration puis exécute un smoke test HTTP sur l'authentification, les logements, les réservations, le calcul du prix, les conflits et les changements de statut.

## Limites connues & prochaines étapes

Ce dépôt présente un MVP démontrable, pas encore une solution prête pour un déploiement commercial :
- Les modules voyageurs, propriétaires, ménage, maintenance et finances restent à développer.
- La session navigateur utilise actuellement un jeton localStorage ; passer à des cookies HttpOnly avec rotation/révocation avant une production réelle.
- Ajouter des tests unitaires approfondis, audit sécurité, monitoring et sauvegardes.
- Restreindre CORS au domaine final et désactiver le compte public de démonstration hors environnement portfolio.

## Auteur

Projet conçu et développé par [Yvi-Beks](https://github.com/Yvi-Beks).
