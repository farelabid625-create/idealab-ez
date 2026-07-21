# IdéaLab

> Plateforme hybride (Reddit + Discord + GitHub + IA) pour transformer des idées en projets concrets.

![Next.js](https://img.shields.io/badge/Next.js-16-black) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue) ![Prisma](https://img.shields.io/badge/Prisma-6-blue) ![Tailwind](https://img.shields.io/badge/Tailwind-4-blue)

## Démarrage rapide (3 minutes)

### Prérequis
- [Node.js 20+](https://nodejs.org/) ou [Bun](https://bun.sh/) (recommandé)
- Git

### Installation

```bash
# 1. Cloner le repo
git clone <ton-repo>
cd idealab

# 2. Installer les dépendances
bun install

# 3. Configurer les variables d'environnement
cp .env.example .env
# → éditer .env et générer NEXTAUTH_SECRET :
#   openssl rand -base64 32

# 4. Créer la base de données + données de démo
bun run db:push
bun run seed

# 5. Lancer le serveur de dev
bun run dev
```

→ Ouvre http://localhost:3000

### Comptes de démo

| Rôle  | Email                   | Mot de passe   |
|-------|-------------------------|----------------|
| Admin | camille@idealab.fr      | password123    |
| User  | hugo@idealab.fr         | password123    |
| User  | thomas@idealab.fr       | password123    |
| User  | ines@idealab.fr         | password123    |

---

## Fonctionnalités

### Pour les utilisateurs
- **🏠 Accueil moderne** avec hero, stats live, feed d'idées
- **👤 Comptes utilisateurs** (inscription/connexion avec NextAuth)
- **💡 Publication d'idées** avec catégories, tags, compétences recherchées
- **👍 Votes et commentaires** sur les idées
- **🤝 Annuaire des talents** filtrable par compétence
- **💬 Chat temps réel** dans les projets (socket.io)
- **📋 Workspace projet** avec Kanban (À faire / En cours / Terminé)
- **🤖 Assistant IA** : analyse d'idée + coaching projet contextuel
- **💳 Paiements Stripe** pour passer PRO (9,90€/mois)
- **👑 Badges PRO** visibles partout

### Pour les admins
- **🛠️ Tableau d'administration** (réservé au rôle ADMIN)
  - 7 cartes statistiques (users, idées, projets, votes, etc.)
  - Graphique : idées publiées sur 7 jours
  - Répartition par catégorie
  - Gestion users : promouvoir PRO, set ADMIN, supprimer
  - Modération idées : mettre en avant, reset votes, supprimer

---

## Stack technique

| Domaine        | Technologie                          |
|----------------|--------------------------------------|
| Framework      | Next.js 16 (App Router)              |
| Language       | TypeScript 5                         |
| Styling        | Tailwind CSS 4 + shadcn/ui           |
| Base de données| Prisma ORM + SQLite (dev) / Postgres (prod) |
| Auth           | NextAuth.js v4 (Credentials)         |
| Paiements      | Stripe (subscriptions)               |
| Temps réel     | Socket.io (mini-service dédié)       |
| IA             | z-ai-web-dev-sdk (chat completions)  |
| State          | Zustand + TanStack Query             |
| Animations     | Framer Motion                        |
| Notifications  | Sonner                               |

---

## Structure du projet

```
idealab/
├── prisma/
│   └── schema.prisma          # Schéma de base de données
├── public/                    # Assets statiques
├── scripts/
│   ├── seed.ts                # Données de démonstration
│   └── check-errors.mjs       # Tests Playwright
├── src/
│   ├── app/
│   │   ├── api/               # Routes API REST
│   │   │   ├── auth/          # NextAuth + signup
│   │   │   ├── admin/         # Routes admin (protégées)
│   │   │   ├── ai/            # Endpoints IA (assist, chat)
│   │   │   ├── ideas/         # CRUD idées + votes + comments
│   │   │   ├── projects/      # Projets + tasks + messages + join
│   │   │   ├── stripe/        # Checkout + portal + webhook
│   │   │   ├── users/         # Annuaire + current user
│   │   │   └── stats/         # Stats publiques
│   │   ├── layout.tsx
│   │   ├── page.tsx           # Page unique avec vues (feed/workspace/admin/etc.)
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/                # shadcn/ui (40+ composants)
│   │   ├── idea-card.tsx
│   │   ├── idea-detail-drawer.tsx
│   │   ├── submit-idea-modal.tsx
│   │   ├── auth-modal.tsx
│   │   ├── project-workspace.tsx
│   │   ├── admin-dashboard.tsx
│   │   ├── skills-directory.tsx
│   │   ├── pricing-view.tsx
│   │   └── providers.tsx
│   └── lib/
│       ├── auth.ts            # Config NextAuth
│       ├── session.ts         # Helpers getCurrentUser / requireAdmin
│       ├── db.ts              # Client Prisma
│       ├── store.ts           # Store Zustand
│       └── types.ts           # Types partagés
├── mini-services/
│   └── chat-service/          # WebSocket pour chat temps réel
│       ├── index.ts
│       └── package.json
├── .env.example
├── vercel.json
├── next.config.ts
└── package.json
```

---

## Commandes disponibles

```bash
# Développement
bun run dev              # Serveur dev (http://localhost:3000)
bun run lint             # Vérifier le code

# Base de données
bun run db:push          # Créer/mettre à jour le schéma
bun run db:generate      # Régénérer le client Prisma
bun run db:migrate       # Créer une migration
bun run db:reset         # Reset complet (⚠️ efface tout)
bun run seed             # Charger les données de démo

# Production
bun run build            # Build standalone
bun run start            # Démarrer le serveur de prod

# Chat temps réel (optionnel en dev local)
bun run chat:start       # Démarre le chat-service sur port 3003
```

---

## Configuration du chat temps réel (optionnel)

Le chat temps réel utilise un mini-service socket.io séparé.

### En développement
```bash
# Terminal 1 : Next.js
bun run dev

# Terminal 2 : Chat-service
bun run chat:start
```

Le frontend détecte automatiquement l'environnement et se connecte au bon endpoint.

### En production (Vercel)
Le chat-service ne peut pas tourner sur Vercel (serverless). Solutions :
1. **Pusher** (recommandé, facile) — voir [DEPLOY.md](./DEPLOY.md#option-pushers-pour-le-temps-réel)
2. **Render/Railway** pour héberger le mini-service séparément
3. **Désactiver le temps réel** (le chat fonctionne en mode polling REST, sans WebSocket)

---

## Mode démo Stripe

Si tu n'as pas encore configuré Stripe, la plateforme fonctionne en **mode démo** :
- Le bouton "Passer à Créateur" passe directement l'utilisateur en PRO
- Aucun paiement réel n'est effectué
- Idéal pour tester le flow sans compte Stripe

Pour activer les vrais paiements, vois [DEPLOY.md](./DEPLOY.md#stripe-paiements-réels).

---

## Documentation

- 📦 [**DEPLOY.md**](./DEPLOY.md) — Déploiement Vercel pas à pas
- 🗄️ [Prisma schema](./prisma/schema.prisma) — Schéma de base de données
- 🌱 [scripts/seed.ts](./scripts/seed.ts) — Données de démo

---

## Roadmap (idées d'évolutions)

- [ ] OAuth Google / GitHub (en plus de email/password)
- [ ] Page profil utilisateur éditable
- [ ] Notifications email (Resend) : nouvelle idée, commentaire, join
- [ ] Notifications push (web-push)
- [ ] Export PDF du plan d'action généré par l'IA
- [ ] Recherche full-text avancée (Meilisearch)
- [ ] App mobile (React Native)
- [ ] Internationalisation (i18n)
- [ ] Mode sombre complet
- [ ] PWA installable

---

## Licence

MIT — Fais ce que tu veux avec ce code. ⚡

---

## Auteur

Construit avec ❤️ pour transformer des idées en projets concrets.
