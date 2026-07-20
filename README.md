# Muslim Clip

Application mobile (Expo) pour créer, regarder et partager du contenu islamique avec licences.

## Ce qui est déjà dans l’app (local / démo)

- Feed vertical, like, commentaire, sauvegarde, signalement
- Publication + licences
- Explorer (recherche / hashtags)
- Profil
- Bibliothèque collaborative (ressources + licences)
- Marketplace (annonces + propositions)
- Messagerie texte
- Notifications
- Tableau revenus (simulation)
- Publicités + politique + validation admin
- Studio : écran placeholder (publication simple déjà dispo)
- Panneau admin (compte username `admin`)

## Lancer

```bash
npm install
npx expo start
```

Scanne le QR avec **Expo Go** (même Wi‑Fi).

## Mode démo

Sans Supabase, tout est stocké sur l’appareil (AsyncStorage).

## Brancher le cloud (avec toi)

1. Compte Supabase + exécuter `supabase/schema.sql`
2. `.env` avec URL + anon key
3. Paiements réels (Stripe) pour marketplace / pubs / retraits
4. Comptes Apple / Google pour publier sur les stores
5. Studio montage avancé (étape dédiée)

Repo: https://github.com/salahmohamedpdg-cyber/muslim-clip
