# Muslim Clip

Application mobile (Expo) pour créer, regarder et partager du contenu islamique avec un système de licences.

## Étape 1 (MVP)

- Feed vertical type Shorts
- Compte / profil
- Publication vidéo + licences
- Like, commentaire, sauvegarde, signalement
- Explorer (recherche + hashtags)

## Lancer en local

```bash
npm install
npx expo start
```

Scanne le QR code avec **Expo Go** (même Wi‑Fi).

## Mode démo

Sans Supabase, les données restent sur l’appareil (AsyncStorage).

## Brancher Supabase

1. Crée un projet sur https://supabase.com
2. Exécute `supabase/schema.sql` dans le SQL Editor
3. Copie `.env.example` → `.env` avec URL + anon key
4. Relance `npx expo start`

## GitHub

Repo: `salahmohamedpdg-cyber/muslim-clip`
