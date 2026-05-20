# ISI Connect 📚

> Plateforme mobile des étudiants de l'ISI — TerangaSkills 2024

[![Expo](https://img.shields.io/badge/Expo-54-black?logo=expo)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React%20Native-0.81-blue?logo=react)](https://reactnative.dev)
[![Supabase](https://img.shields.io/badge/Supabase-Backend-green?logo=supabase)](https://supabase.com)
[![License](https://img.shields.io/badge/License-MIT-yellow)](LICENSE)

---

## Problème résolu

Les étudiants sénégalais (ISI, UCAD, ESP) n'ont **aucune plateforme centralisée** pour partager leurs cours, accéder aux anciens examens et s'entraider. Tout passe par des groupes WhatsApp désorganisés où les fichiers expirent et les informations se perdent.

## Solution : ISI Connect

Une application mobile **complète, rapide et moderne** qui centralise :

- Les **cours et documents** partagés par les étudiants
- Les **anciens examens** classés par matière et année
- Les **discussions en temps réel** par filière
- Les **annonces officielles** de l'administration

---

## Fonctionnalités

| Fonctionnalité | Description |
|---|---|
| Authentification | Inscription, connexion, réinitialisation mot de passe |
| Feed personnalisé | Annonces + nouveaux documents combinés |
| Documents | Upload PDF, recherche, filtres par catégorie |
| Examens | Anciens sujets filtrés par matière et année |
| Discussion | Fils de questions/réponses par filière |
| Chat temps réel | Messagerie instantanée (Supabase Realtime) |
| Profil | Photo, bio, historique des documents publiés |
| Notifications | Badge en temps réel sur les nouvelles conversations |
| Démo jury | Compte pré-chargé, 1 tap pour se connecter |

---

## Stack technique

| Couche | Technologie |
|---|---|
| Framework | React Native + Expo SDK 54 |
| Langage | JavaScript ES2022+ |
| Navigation | Expo Router v3 (file-based) |
| Backend | Supabase (Auth, PostgreSQL, Storage, Realtime) |
| État global | Zustand |
| Data fetching | TanStack Query v5 |
| Formulaires | React Hook Form + Zod |
| Animations | React Native Reanimated 4 |
| Icônes | Expo Vector Icons (Ionicons) |
| Polices | Poppins + Inter (Google Fonts) |

---

## Architecture

```
ISIConnect/
├── app/                    # Expo Router (file-based routing)
│   ├── _layout.jsx         # Root : QueryClient + Fonts + Guard
│   ├── onboarding.jsx      # 3 slides animés (premier lancement)
│   ├── (auth)/             # Écrans non-protégés
│   │   ├── login.jsx
│   │   ├── register.jsx
│   │   └── forgot-password.jsx
│   ├── (tabs)/             # Écrans protégés (tab bar)
│   │   ├── index.jsx       # Feed
│   │   ├── documents.jsx
│   │   ├── exams.jsx
│   │   ├── discussion.jsx
│   │   └── profile.jsx
│   └── chat/[id].jsx       # Chat temps réel
├── components/             # Composants réutilisables
├── hooks/                  # Logique métier (React Query)
├── services/               # Appels Supabase
├── store/                  # État global (Zustand)
├── constants/              # Couleurs, typo, espacement
└── utils/                  # Formatters, validators, storage
```

---

## Installation

### Prérequis

- Node.js 18+
- npm 9+
- Expo CLI : `npm install -g expo-cli`
- Expo Go sur votre téléphone ([iOS](https://apps.apple.com/app/expo-go/id982107779) / [Android](https://play.google.com/store/apps/details?id=host.exp.exponent))

### 1. Cloner et installer

```bash
git clone https://github.com/votre-username/isi-connect.git
cd ISIConnect
npm install --legacy-peer-deps
```

### 2. Configurer Supabase

Créez un projet sur [supabase.com](https://supabase.com), puis :

```bash
cp .env.example .env
```

Remplissez `.env` avec vos clés :

```env
EXPO_PUBLIC_SUPABASE_URL=https://votre-projet.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=votre-anon-key
```

### 3. Initialiser la base de données

Dans **SQL Editor** de votre dashboard Supabase :

1. Exécutez `supabase_schema.sql` (tables + RLS + Storage)
2. Créez un compte démo dans **Authentication > Users** :
   - Email : `demo@isi.sn`
   - Password : `Demo2024!`
3. Copiez l'UUID du compte démo
4. Dans `supabase_demo_data.sql`, remplacez `DEMO_USER_UUID` par cet UUID
5. Exécutez `supabase_demo_data.sql`

### 4. Lancer l'application

```bash
npx expo start
```

Scannez le QR code avec **Expo Go**. Sur Android, utilisez l'appareil photo ; sur iOS, le lecteur de QR code natif.

---

## Compte démo (jury)

Sur l'écran de connexion, appuyez sur **"Compte démo (jury)"** pour pré-remplir automatiquement :

| Champ | Valeur |
|---|---|
| Email | `demo@isi.sn` |
| Mot de passe | `Demo2024!` |

Le compte démo dispose de données pré-chargées : annonces, cours, examens, discussions.

---

## Palette de couleurs

| Rôle | Couleur | Hex |
|---|---|---|
| Primaire | Bleu ISI | `#1A73E8` |
| Accent | Violet | `#6C63FF` |
| Fond | Bleu nuit | `#0F172A` |
| Surface | Bleu sombre | `#1E293B` |
| Succès | Vert | `#10B981` |
| Erreur | Rouge | `#EF4444` |

---

## Base de données

### Schéma (7 tables)

```
auth.users (Supabase)
    └── profiles (profil étendu)
            ├── documents ──── categories
            ├── announcements
            ├── exams
            └── discussions
                    └── messages (Realtime activé)
```

### Storage buckets

| Bucket | Contenu | Taille max |
|---|---|---|
| `avatars` | Photos de profil | 2 MB |
| `documents` | Cours PDF | 20 MB |
| `exams` | Examens PDF | 20 MB |

---

## Sécurité (Row Level Security)

Toutes les tables ont **RLS activé** :

- Un étudiant ne peut **modifier/supprimer que ses propres** documents et messages
- Les annonces ne sont publiables **que par les admins** (`is_admin = true`)
- Les données expirées (`expires_at`) sont **automatiquement masquées**

---

## Performance & Mobile Africa

- **Lazy loading** : React Query avec `staleTime` configuré par écran
- **Cache offline** : TanStack Query garde les données en mémoire
- **Images compressées** : `expo-image` avec cache automatique
- **Pagination** : `limit/offset` sur toutes les requêtes longues
- **Bundle optimisé** : Hermes engine + tree-shaking Expo

---

## Auteur

**Elhadj Birane Diallo** — Candidat TerangaSkills 2024

Développé avec ❤️ pour la communauté étudiante sénégalaise.
