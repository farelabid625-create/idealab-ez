# Déploiement IdéaLab

Ce guide t'explique comment déployer IdéaLab en production sur **Vercel** (recommandé) ou sur ton propre serveur.

---

## Sommaire

1. [Pré-requis](#pré-requis)
2. [Déploiement Vercel (recommandé)](#déploiement-vercel-recommandé)
3. [Configurer la base de données](#configurer-la-base-de-données)
4. [Configurer Stripe (paiements réels)](#stripe-paiements-réels)
5. [Option : chat temps réel](#option-pushers-pour-le-temps-réel)
6. [Déploiement alternatif (VPS)](#déploiement-alternatif-vps)
7. [Dépannage](#dépannage)

---

## Pré-requis

Avant de commencer, tu as besoin de :

- Un compte [GitHub](https://github.com/) (pour pusher ton code)
- Un compte [Vercel](https://vercel.com/) (gratuit pour commencer)
- Une clé Stripe (optionnel — mode démo sinon)

---

## Déploiement Vercel (recommandé)

Vercel est le plus simple : intégration native Next.js, déploiement automatique depuis GitHub, HTTPS gratuit, CDN mondial.

### Étape 1 : Préparer ton repo GitHub

```bash
# À la racine du projet
git init
git add .
git commit -m "Initial commit — IdéaLab"
git branch -M main
git remote add origin https://github.com/TON_USERNAME/idealab.git
git push -u origin main
```

### Étape 2 : Connecter à Vercel

1. Va sur https://vercel.com/new
2. Clique **"Import Git Repository"**
3. Choisis ton repo `idealab`
4. Vercel détecte automatiquement Next.js — laisse les paramètres par défaut

### Étape 3 : Configurer les variables d'environnement

Dans l'écran de configuration Vercel, ajoute ces variables :

| Variable              | Valeur                                                       |
|-----------------------|--------------------------------------------------------------|
| `NEXTAUTH_SECRET`     | Génère avec `openssl rand -base64 32`                        |
| `NEXTAUTH_URL`        | `https://TON-PROJET.vercel.app` (remplace par ton URL Vercel) |
| `DATABASE_URL`        | Voir [Configurer la base de données](#configurer-la-base-de-données) |
| `STRIPE_SECRET_KEY`   | (Optionnel) `sk_test_...` ou `sk_live_...`                  |
| `STRIPE_WEBHOOK_SECRET` | (Optionnel) `whsec_...`                                    |

### Étape 4 : Déployer

Clique **"Deploy"**. Vercel va :
1. Installer les dépendances (`bun install`)
2. Générer le client Prisma (`prisma generate`)
3. Builder l'app (`next build`)
4. Déployer sur un CDN mondial

🎉 Ton site est en ligne sur `https://TON-PROJET.vercel.app` !

### Étape 5 : Mettre à jour NEXTAUTH_URL

Une fois l'URL Vercel connue, mets à jour la variable `NEXTAUTH_URL` dans :
- Vercel → Settings → Environment Variables
- Redéploie (Vercel → Deployments → "Redeploy")

---

## Configurer la base de données

### Option A : Vercel Postgres (le plus simple)

1. Dans ton dashboard Vercel : **Storage** → **Create Database** → **Postgres**
2. Choisis le plan **Free** (suffisant pour débuter)
3. Une fois créée, Vercel t'affiche l'URL de connexion
4. Ajoute-la comme variable `DATABASE_URL` dans Vercel

### Option B : Neon (alternative gratuite)

1. Va sur https://neon.tech/
2. Crée un compte et une base de données
3. Copie la `DATABASE_URL` fournie
4. Ajoute-la dans Vercel → Settings → Environment Variables

### Option C : Supabase (alternative avec dashboard)

1. Va sur https://supabase.com/
2. Crée un projet
3. Dans **Project Settings → Database**, copie la `Connection string` (mode "Session pooler" recommandé)
4. Ajoute-la comme `DATABASE_URL` dans Vercel

### Adapter le schéma Prisma pour Postgres

Le schéma actuel utilise SQLite. Pour Postgres, modifie `prisma/schema.prisma` :

```prisma
datasource db {
  provider = "postgresql"  // ← changer ici
  url      = env("DATABASE_URL")
}
```

Puis :
```bash
bun run db:push  # crée les tables
bun run seed     # charge les données démo
```

### Seed en production

Après le 1er déploiement, exécute le seed :

```bash
# En local, avec les variables d'env de prod
DATABASE_URL="postgresql://..." bun run seed
```

⚠️ Ne relance pas `seed` après — ça écrase les données existantes.

---

## Stripe : paiements réels

### 1. Créer un compte Stripe

1. Va sur https://dashboard.stripe.com/register
2. Complète ton compte ( KYC obligatoire pour activer les paiements réels)

### 2. Récupérer tes clés API

Dans **Developers → API Keys** :
- `STRIPE_SECRET_KEY` : commence par `sk_test_` (test) ou `sk_live_` (prod)
- `STRIPE_PUBLISHABLE_KEY` : commence par `pk_test_` ou `pk_live_`

### 3. Configurer le webhook

Stripe doit notifier ton app quand un paiement réussit.

1. Dans Stripe → **Developers → Webhooks → Add endpoint**
2. URL : `https://TON-PROJET.vercel.app/api/stripe/webhook`
3. Événements à écouter :
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
4. Stripe génère un **Signing secret** (`whsec_...`) → `STRIPE_WEBHOOK_SECRET`

### 4. Ajouter les variables dans Vercel

```
STRIPE_SECRET_KEY=sk_live_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
```

### 5. Tester en local avec Stripe CLI

```bash
# Installer Stripe CLI : https://stripe.com/docs/stripe-cli
stripe login

# Forward les webhooks vers ton localhost
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Stripe CLI affiche un `whsec_...` à utiliser comme `STRIPE_WEBHOOK_SECRET` en local.

### 6. Tester le flow complet

1. Va sur `/pricing`
2. Clique "Passer à Créateur"
3. Stripe Checkout s'ouvre avec carte test : `4242 4242 4242 4242` (n'importe quelle date future, n'importe quel CVC)
4. Paiement réussi → tu es PRO 🎉

---

## Option : Pusher pour le temps réel

Le chat temps réel utilise socket.io, qui ne fonctionne pas sur Vercel (serverless). Solutions :

### Solution A : Pusher (recommandé, 200K messages/mois gratuits)

1. Crée un compte sur https://pusher.com/
2. Crée une app, récupère `app_id`, `key`, `secret`, `cluster`
3. Ajoute les variables dans `.env` :
   ```
   PUSHER_APP_ID=xxx
   PUSHER_KEY=xxx
   PUSHER_SECRET=xxx
   PUSHER_CLUSTER=eu
   ```
4. Installe les packages : `bun add pusher pusher-js`
5. Remplace `mini-services/chat-service/index.ts` par une route API qui déclenche Pusher

(voir [guide Pusher + Next.js](https://pusher.com/docs/channels/using_channels/nextjs/))

### Solution B : Désactiver le temps réel

Le chat fonctionne déjà en mode REST (polling) — tu peux juste désactiver socket.io :

Dans `src/components/project-workspace.tsx`, supprime le bloc `useEffect` qui initie le socket, et garde uniquement les requêtes REST `/api/projects/[id]/messages`.

Le chat sera alors actualisé toutes les N secondes (ou via un bouton "Rafraîchir").

### Solution C : Héberger le mini-service ailleurs

Déploie `mini-services/chat-service/` sur [Render](https://render.com/) ou [Railway](https://railway.app/) (gratuit pour commencer), puis modifie l'URL de connexion côté frontend.

---

## Déploiement alternatif (VPS)

Si tu préfères ton propre serveur (DigitalOcean, Hetzner, OVH...) :

### Avec Docker

Crée un `Dockerfile` :

```dockerfile
FROM oven/bun:1 AS base
WORKDIR /app

# Install
COPY package.json bun.lockb ./
RUN bun install --frozen-lockfile --production

# Build
COPY . .
RUN bun run vercel-build

# Run
EXPOSE 3000
CMD ["bun", ".next/standalone/server.js"]
```

Build & run :
```bash
docker build -t idealab .
docker run -p 3000:3000 --env-file .env idealab
```

### Avec PM2 (sans Docker)

```bash
# Sur le serveur
git clone <ton-repo>
cd idealab
bun install
bun run vercel-build

# Démarrer avec PM2
npm install -g pm2
pm2 start "bun .next/standalone/server.js" --name idealab
pm2 startup
pm2 save
```

### Nginx + SSL

```nginx
server {
    listen 80;
    server_name ton-domaine.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name ton-domaine.com;

    ssl_certificate /etc/letsencrypt/live/ton-domaine.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/ton-domaine.com/privkey.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

SSL gratuit avec Let's Encrypt :
```bash
sudo certbot --nginx -d ton-domaine.com
```

---

## Dépannage

### Erreur : "Database connection failed"

Vérifie que `DATABASE_URL` est bien au format attendu :
- SQLite : `file:./db/custom.db`
- Postgres : `postgresql://user:pass@host:5432/db?sslmode=require`

### Erreur : "NEXTAUTH_SECRET is missing"

Génère un secret et ajoute-le :
```bash
openssl rand -base64 32
```

### Erreur : "Prisma Client not generated"

Sur Vercel, le build devrait le faire automatiquement grâce à `vercel-build: "prisma generate && next build"`.

En local :
```bash
bun run db:generate
```

### Erreur 401 au login

Vérifie :
1. Que le mot de passe est correct (par défaut : `password123`)
2. Que la DB a été seedée : `bun run seed`
3. Que `NEXTAUTH_URL` correspond à l'URL d'accès (en prod, doit être `https://ton-domaine.com`)

### Stripe webhook ne fonctionne pas

1. Vérifie que l'URL du webhook est `https://ton-domaine.com/api/stripe/webhook`
2. Vérifie que `STRIPE_WEBHOOK_SECRET` correspond au signing secret Stripe
3. Teste avec : `stripe listen --forward-to localhost:3000/api/stripe/webhook`

### Le chat temps réel ne marche pas

Si tu n'as pas déployé le mini-service socket.io, le chat fonctionne en mode polling (REST). Pour activer le temps réel, vois [Option : chat temps réel](#option-pushers-pour-le-temps-réel).

### Hydration mismatch

Vérifie que tu n'utilises pas `localStorage` ou `window` au rendu serveur. Utilise `useEffect` pour ces accès.

---

## Support

- 📖 [Next.js docs](https://nextjs.org/docs)
- 📖 [Prisma docs](https://www.prisma.io/docs)
- 📖 [NextAuth docs](https://next-auth.js.org/)
- 📖 [Stripe docs](https://stripe.com/docs)

Bon déploiement ! 🚀
