# PrestigeOS

> **Le cockpit opérationnel des conciergeries et locations saisonnières.**

PrestigeOS est un SaaS de gestion conçu pour les conciergeries, gestionnaires locatifs et opérateurs de locations courte durée. Le produit vise à centraliser les logements, réservations, voyageurs, opérations terrain et indicateurs financiers dans un espace de travail unique.

![Statut](https://img.shields.io/badge/statut-MVP%20en%20construction-c6a66f)
![Frontend](https://img.shields.io/badge/frontend-React%20%2B%20TypeScript-61dafb)
![Backend](https://img.shields.io/badge/backend-Node.js-43853d)
![Database](https://img.shields.io/badge/database-PostgreSQL-336791)

## Vision produit

Permettre à une équipe de conciergerie de piloter son portefeuille de logements et ses opérations quotidiennes avec une vision claire de l'activité.

### Modules de la feuille de route

- [x] Socle monorepo React / Node.js
- [x] Modèle de données initial PostgreSQL / Prisma
- [x] Inscription et connexion par JWT
- [x] Contrôle de santé de l'API et de PostgreSQL
- [ ] CRUD logements et gestion des disponibilités
- [ ] Réservations et détection des conflits de dates
- [ ] Fiches voyageurs et propriétaires
- [ ] Planning ménage et interventions
- [ ] Revenus, commissions et dépenses
- [ ] Gestion des rôles et permissions
- [ ] Tests automatisés et déploiement de démonstration

## Stack technique

| Couche | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite, Lucide |
| API | Node.js, Express, TypeScript |
| Base de données | PostgreSQL 16 |
| ORM | Prisma |
| Authentification | JWT, bcrypt |
| Validation | Zod |
| Qualité | TypeScript strict, à compléter par tests et CI |

## Architecture

```text
PrestigeOS/
├── apps/
│   ├── api/
│   │   ├── prisma/schema.prisma
│   │   └── src/
│   │       ├── routes/auth.ts
│   │       └── server.ts
│   └── web/
│       └── src/
│           ├── App.tsx
│           ├── main.tsx
│           └── styles.css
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

4. Générer le client Prisma et appliquer le schéma :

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

## Endpoints disponibles

| Méthode | Route | Description |
|---|---|---|
| GET | `/api/health` | État API / PostgreSQL |
| POST | `/api/auth/register` | Création de compte |
| POST | `/api/auth/login` | Connexion |

Les mots de passe sont hachés avec bcrypt. Les endpoints d'authentification appliquent une validation des entrées et une limitation de débit. Le jeton JWT est actuellement conservé côté navigateur pour le MVP ; une stratégie de session renforcée (cookie HttpOnly, rotation et révocation) est à prévoir avant une mise en production.

## Configuration

Voir [.env.example](.env.example). Ne jamais committer de secrets ou de fichiers `.env`.

## État du projet

Le dépôt évolue par étapes. Les cases cochées correspondent au socle ajouté dans le code ; les autres fonctionnalités sont planifiées et ne doivent pas être considérées comme disponibles. Les tests, l'audit de sécurité et le déploiement public restent à réaliser.

## Auteur

Projet personnel développé par [Yvi-Beks](https://github.com/Yvi-Beks).
