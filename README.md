# Saydaliti صيدليتي — Next.js + Tailwind CSS

Le bon médicament, dans la bonne pharmacie, maintenant. Projet de hackathon santé (Algérie).

## Lancer
```
npm install
npm run dev
```
Puis ouvrir http://localhost:3000.

## Connexion Supabase

Le catalogue et les pharmacies partagées utilisent Supabase. Configurez ces variables dans `.env.local` (ne mettez jamais une clé `service_role` dans le navigateur) :

```env
NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
NEXT_PUBLIC_PUBLISHABLE_KEY=<publishable-or-anon-key>
GOOGLE_API_KEY=<server-side-gemini-api-key>
```

Le client lit `public.products` et les pharmacies `public.pharmacies` dont `etat = 'active'` et dont l'emplacement est renseigné. Les colonnes `products.name`, `dci`, `forme` et `requires_ordonnance` alimentent le catalogue. La pharmacie utilise `name`, `wilaya_code`, `commune`, `address`, `localisation` (point GeoJSON), `open_hours`, `close_hours`, `open_days`, `is_de_garde` et `phone`. `open_days` est interprété comme les jours PostgreSQL `0` (dimanche) à `6` (samedi). Les inscriptions et connexions de pharmaciens passent par Supabase Auth; chaque compte doit posséder une pharmacie avec `owner_id = auth.uid()`.

Activez RLS et créez des politiques équivalentes à celles-ci (à adapter si vous avez déjà des politiques) :

```sql
alter table public.products enable row level security;
create policy "products are readable" on public.products
  for select to anon, authenticated using (true);

alter table public.pharmacies enable row level security;
create policy "active pharmacies and own profile are readable" on public.pharmacies
  for select to anon, authenticated
  using (etat = 'active' or owner_id = auth.uid());
create policy "pharmacists can register their pharmacy" on public.pharmacies
  for insert to authenticated with check (owner_id = auth.uid());
create policy "pharmacists can update their pharmacy" on public.pharmacies
  for update to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());
```

Si la confirmation d'adresse e-mail est activée, confirmez l'adresse puis reconnectez-vous pour finaliser la création de la pharmacie. Appliquez `supabase/migrations/20261208203000_medicine_availability.sql` dans le SQL Editor Supabase pour créer le stock partagé et la fonction RPC `search_medicament_availability(p_product_ids text[])`. Les comptes pharmaciens mettent alors à jour le stock de leur pharmacie; le catalogue IA nécessite aussi une clé Gemini côté serveur (`GOOGLE_API_KEY`, ou `GEMINI_API_KEY`). Les profils patients, réservations, avis et recherches restent en données de démonstration tant que leurs tables ne sont pas définies. Les informations sans colonne correspondante (quartier, services, WhatsApp et annonces) ne sont conservées que localement.

Pour les mises à jour en direct, activez Realtime pour `public.pharmacies` et `public.products`. Les médicaments inconnus importés par CSV restent locaux : leur ajout à `products` devra aussi fournir le champ obligatoire `ppa`.

## Pages
| Route | Fichier | Rôle |
|---|---|---|
| `/` | `src/app/(site)/page.tsx` | Landing page (React + Tailwind) : services, étapes, espace pharmacien, FAQ, contact |
| `/compte` | `src/app/(site)/compte/page.tsx` + `src/components/CompteForm.tsx` | Compte patient obligatoire : inscription / connexion |
| `/app` | `src/app/(espace)/app/page.tsx` | App patient : recherche, carte, rayon, réservation + QR, avis, photo IA |
| `/pharmacien` | `src/app/(espace)/pharmacien/page.tsx` | Espace pharmacien : inscription, stock, import CSV, scan QR, statistiques, profil |

## Organisation
- Le code de l'application se trouve dans `src/`; `public/` et les fichiers de configuration restent à la racine.
- `src/app/(site)/` : pages en **Tailwind** (`globals.css` contient les couleurs Saydaliti : `bg-brand`, `text-navy`, `bg-brand-soft`…).
- `src/app/(espace)/` : les deux écrans « app » gardent leur CSS d'origine (`legacy.css`), sans Tailwind, pour un rendu identique.
  - `src/components/LegacyApp.tsx` affiche leur structure (`src/lib/markup.ts`) puis charge leurs scripts depuis `public/legacy/` (`commun.js`, `app.js`, `pharmacien.js`, `agent.js`).
  - On y arrive toujours par un lien classique `<a href>` (chargement complet), car ces scripts déclarent des variables globales.
- `src/lib/db.js` : **la seule couche de données**. Le catalogue et les pharmacies utilisent Supabase; les fonctions sans table fournie utilisent `localStorage`.
- `src/lib/seed.js` : données de démonstration pour les fonctions qui ne sont pas encore reliées à une table.
- `public/legacy/agent.js` : appelle l'API d'identification Gemini; la clé reste côté serveur.

> ⚠️ Ne mettez jamais de clé d'API dans le code du navigateur. Avec Supabase, seule la clé publique `anon` va dans le navigateur, et les règles RLS protègent les données.

## Comptes de test
- Patient : `patient@saydaliti.test` / `Demo1234!`
- Pharmacien : créez un compte depuis `/pharmacien` (Supabase Auth).

## Suite possible
Réécrire `/app` et `/pharmacien` en composants React + Tailwind, écran par écran (aujourd'hui : HTML + scripts d'origine dans Next.js).
