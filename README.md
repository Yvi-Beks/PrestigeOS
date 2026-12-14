# PrestigeOS

> **The operating system for premium hospitality.**

PrestigeOS est une plateforme SaaS de gestion conçue pour les conciergeries et les opérateurs de locations saisonnières. Elle centralise les logements, réservations et indicateurs d'activité dans une interface premium et responsive.

![Statut](https://img.shields.io/badge/statut-MVP%20en%20construction-c6a66f)
![Frontend](https://img.shields.io/badge/frontend-React%20%2B%20TypeScript-61dafb)
![Backend](https://img.shields.io/badge/backend-Node.js-43853d)
![Database](https://img.shields.io/badge/database-PostgreSQL-336791)

## Fonctionnalités du MVP

- Authentification par e-mail et mot de passe (bcrypt + JWT).
- Dashboard avec indicateurs calculés depuis les données du compte.
- Gestion des logements : création, ville, adresse, capacité et tarif par nuit.
- Gestion des réservations : création, voyageurs, dates, montant calculé et statuts.
- Détection des chevauchements de réservations et contrôle de capacité.
- Isolation des données par compte utilisateur sur les logements et réservations.
- Vérification de l'état de l'API et de PostgreSQL.

## Stack technique

| Couche | Technologies |
|---|---|
| Frontend | React 18, TypeScript, Vite, Lucide |
| API | Node.js, Express 4, TypeScript |
| Base de données | PostgreSQL 16 |
| ORM | Prisma |
| Authentification | JWT, bcryptjs |
| Validation | Zod |
| CI | GitHub Actions |

## Architecture

```text
PrestigeOS/
├── apps/
│   ├── api/
│   │   ├── prisma/schema.prisma
│   │   └── src/
│   │       ├── middleware/auth.ts
│   │       ├── routes/auth.ts
│   │       ├── routes/properties.ts
│   │       ├── routes/reservations.ts
│   │       └── server.ts
│   └── web/src/
│       ├── App.tsx
│       ├── main.tsx
│       └── styles.css
├── .github/workflows/ci.yml
├── .env.example
├── docker-compose.yml
└── package.json
```

## Démarrage local

Prérequis : Node.js 20+, npm et Docker Desktop.

1. Cloner le dépôt et installer les dépendances :

   ```bash
   git clone https://github.com/Yvi-Beks/PrestigeOS.git
   cd PrestigeOS
   npm install
   ```

2. Créer le fichier d'environnement :

   ```bash
   cp .env.example .env
   ```

   Remplacer impérativement `JWT_SECRET` par une valeur aléatoire d'au moins 32 caractères.

3. Démarrer PostgreSQL :

   ```bash
   docker compose up -d db
   ```

4. Générer le client Prisma et créer la base :

   ```bash
   npm run db:generate
   npm --workspace @prestigeos/api run db:migrate -- --name init
   ```

5. Lancer l'interface et l'API :

   ```bash
   npm run dev
   ```

- Interface : http://localhost:5173
- API health check : http://localhost:4000/api/health

## API

Toutes les routes métier nécessitent un jeton Bearer obtenu via l'authentification.

| Méthode | Route | Description |
|---|---|---|
| GET | `/api/health` | État API / PostgreSQL |
| POST | `/api/auth/register` | Création de compte |
| POST | `/api/auth/login` | Connexion |
| GET | `/api/properties` | Lister ses logements |
| POST | `/api/properties` | Ajouter un logement |
| DELETE | `/api/properties/:id` | Supprimer un logement sans réservation |
| GET | `/api/reservations` | Lister ses réservations |
| POST | `/api/reservations` | Créer une réservation |
| PATCH | `/api/reservations/:id/status` | Modifier le statut d'un séjour |

## Sécurité et limites connues

- Mots de passe hachés avec bcrypt et validation des entrées avec Zod.
- Rate limiting sur les routes d'authentification.
- Les accès métier sont protégés par JWT et filtrés par propriétaire du compte.
- Le jeton est conservé côté navigateur pour ce MVP. Une stratégie de session renforcée (cookie HttpOnly, rotation et révocation) est à prévoir avant une mise en production.
- Les tests automatisés, l'audit de sécurité, la gestion avancée des rôles et le déploiement public restent à réaliser.
- Pour une base locale déjà migrée avec l'ancien schéma, créer une migration de mise à niveau dédiée avant de relancer Prisma. Sur une base neuve, la commande d'initialisation ci-dessus suffit.

## Feuille de route

- [x] Socle React / Node.js / PostgreSQL
- [x] Authentification et protection JWT
- [x] Dashboard premium responsive
- [x] Gestion des logements
- [x] Gestion des réservations et prévention des conflits
- [ ] Fiches voyageurs et propriétaires
- [ ] Planning ménage et maintenance
- [ ] Revenus, commissions et dépenses
- [ ] Tests unitaires et d'intégration
- [ ] Déploiement de démonstration

## Auteur

Projet personnel développé par [Yvi-Beks](https://github.com/Yvi-Beks).
