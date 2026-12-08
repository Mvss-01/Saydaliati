# Saydaliti صيدليتي — Next.js + Tailwind CSS

Le bon médicament, dans la bonne pharmacie, maintenant. Projet de hackathon santé (Algérie).

## Lancer
```
npm install
npm run dev
```
Puis ouvrir http://localhost:3000.

## Pages
| Route | Fichier | Rôle |
|---|---|---|
| `/` | `app/(site)/page.tsx` | Landing page (React + Tailwind) : services, étapes, espace pharmacien, FAQ, contact |
| `/compte` | `app/(site)/compte/page.tsx` + `components/CompteForm.tsx` | Compte patient obligatoire : inscription / connexion |
| `/app` | `app/(espace)/app/page.tsx` | App patient : recherche, carte, rayon, réservation + QR, avis, photo IA |
| `/pharmacien` | `app/(espace)/pharmacien/page.tsx` | Espace pharmacien : inscription, stock, import CSV, scan QR, statistiques, profil |

## Organisation
- `app/(site)/` : pages en **Tailwind** (`globals.css` contient les couleurs Saydaliti : `bg-brand`, `text-navy`, `bg-brand-soft`…).
- `app/(espace)/` : les deux écrans « app » gardent leur CSS d'origine (`legacy.css`), sans Tailwind, pour un rendu identique.
  - `components/LegacyApp.tsx` affiche leur structure (`lib/markup.ts`) puis charge leurs scripts depuis `public/legacy/` (`commun.js`, `app.js`, `pharmacien.js`, `agent.js`).
  - On y arrive toujours par un lien classique `<a href>` (chargement complet), car ces scripts déclarent des variables globales.
- `lib/db.js` : **la seule couche de données**, à brancher sur Supabase (voir le haut du fichier : tables, règles RLS, format des objets). Aujourd'hui elle utilise le `localStorage` du navigateur.
- `lib/seed.js` : données de test (167 médicaments, 38 pharmacies dans 19 villes d'Algérie, avis, recherches).
- `public/legacy/agent.js` : **à compléter** avec votre agent IA qui reconnaît un médicament sur une photo (`AGENT_BRANCHE = true`).

> ⚠️ Ne mettez jamais de clé d'API dans le code du navigateur. Avec Supabase, seule la clé publique `anon` va dans le navigateur, et les règles RLS protègent les données.

## Comptes de test
- Patient : `patient@saydaliti.test` / `Demo1234!`
- Pharmacies : `ph-01@saydaliti.test` à `ph-38@saydaliti.test` / `Demo1234!`

## Suite possible
Réécrire `/app` et `/pharmacien` en composants React + Tailwind, écran par écran (aujourd'hui : HTML + scripts d'origine dans Next.js).
