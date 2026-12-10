# Matchy — CLAUDE.md

## Le projet en une phrase
Matchy aide un groupe de foot incomplet à Angers (« il nous en manque 2 ») à trouver vite les joueurs qui lui manquent, près du terrain et du bon niveau, pour qu'il puisse réserver son créneau (Urban Soccer, etc.).

## Périmètre V1 : foot à 5 uniquement
1. **Auth** : lien magique par email (Supabase) + Google. Case « J'ai 18 ans ou plus » obligatoire.
2. **Profil** : prénom, photo optionnelle (compressée côté client), poste préféré (gardien / défenseur / milieu / attaquant / peu importe), niveau 1–5 auto-évalué, ville, rayon de recherche (10 km par défaut).
3. **Annonce** « Il nous manque X joueurs » : centre (liste gérée par l'admin, avec adresse + lat/lng), date/heure, nb de places, fourchette de niveau, prix indicatif par joueur (payé sur place), mot libre, lien WhatsApp optionnel.
4. **Liste des annonces** : triée par date, filtrée par distance (haversine **depuis le terrain** vers la ville du joueur) et par niveau compatible.
5. **Rejoindre en un clic** : place décomptée de façon atomique ; annonce complète → fermée automatiquement + organisateur prévenu.
6. **Désistement** : libre jusqu'à H-3 ; après, compté comme absence.
7. **Push** (Web Push VAPID) : nouvelle annonce → joueurs dans le rayon et au bon niveau ; nouveaux messages ; annonce complète.
8. **Fiabilité** : après le match, l'organisateur coche les présents. Score = % de présence, visible sur le profil. No-show et désistement tardif le font baisser.
9. **Messagerie** : un fil par match (orga + inscrits), MP uniquement entre joueurs ayant déjà un match en commun, temps réel (Supabase Realtime), badge non-lus, push. Bouton « signaler » sur chaque message, « bloquer » sur chaque profil.
10. **Admin** : gestion des centres, signalements, suspension de comptes, stats « matchs complétés grâce à Matchy » par centre et par mois (argument commercial clé).

### Hors périmètre V1 (ne pas coder, ne pas bloquer)
Autres sports, paiement en ligne/commissions, matching « Tinder », app native.
→ **Architecture multisport dès maintenant** : table `sports` (slug, nom, couleur, type de critère `level` | `pace`), champ `sport_id` sur `profiles` (ou table `profile_sports`) et `listings`. Seul `foot5` est actif. Les sports d'endurance utiliseront une allure (km/h, min/km) au lieu du niveau.

## Stack — règle absolue : ZÉRO COÛT
- **Next.js (App Router) + TypeScript + Tailwind**, PWA installable (manifest + service worker).
- **Vercel Hobby**, adresse `*.vercel.app`, pas de domaine payant.
- **Supabase Free** : Postgres, Auth, Storage (photos), Realtime (messagerie).
- **Web Push** standard, clés VAPID, lib `web-push` (MIT, gratuite).
- **Emails** : ceux de Supabase uniquement. **Google OAuth** (gratuit).
- **Distances** : haversine dans le code. Carte éventuelle : Leaflet + tuiles OpenStreetMap.
- Interdits : API d'IA, SMS, cartes payantes, tout service nécessitant une carte bancaire.
- **Avant d'ajouter un service / une lib / une API : vérifier qu'il est gratuit sans CB et le dire. Si quelque chose est payant : s'arrêter et demander.**
- Économie des quotas : photos redimensionnées (~512 px, WebP/JPEG) avant upload, requêtes ciblées, pagination, pas de polling, abonnements Realtime limités aux fils ouverts.

## Identité et ton
- Logo : « **Matchy** » en gros, le sport en petit dessous (« foot »).
- Une couleur par sport : **vert** pour le foot (via `sports.color`, thème dynamique).
- **Mobile d'abord**, utilisable en 10 secondes au dernier moment.
- Ton fun, complice, façon groupe WhatsApp (« Il en manque deux, t'es chaud ? »). Textes RGPD / consentement / sécurité : **sobres**.

## Règles RGPD et sécurité
- Strict minimum de données. Jamais d'adresse ni de téléphone de joueur affichés (on n'en collecte pas).
- Position = ville + rayon uniquement, pas de géolocalisation continue.
- Majeurs uniquement (case à cocher à l'inscription, horodatée).
- Suppression du compte et de toutes les données en libre-service.
- Row Level Security activée sur **toutes** les tables Supabase. La clé `service_role` ne sort jamais du serveur.
- Données de test réalistes autour d'Angers (seed).

## Méthode de travail
- Une étape à la fois, dans l'ordre du plan. Avant : expliquer. Après : ce qui marche, comment tester, ce qui reste. **Attendre la validation** avant l'étape suivante.
- En cas de doute : poser la question au lieu de deviner.
- Code et noms techniques en anglais, interface et docs en français.

## Plan (validé ou non : voir l'état en tête de réponse)
0. CLAUDE.md + plan
1. Init Next.js/TS/Tailwind + PWA de base + projet Supabase + déploiement Vercel vide
2. Auth (lien magique + Google, case majeur) + profil joueur + suppression de compte
3. Schéma `sports` / `centers` / `listings`, seed Angers, création d'annonce, admin des centres
4. Liste des annonces (distance haversine depuis le terrain, niveau, tri par date)
5. Rejoindre / se désister (H-3) / fermeture auto quand complet
6. Notifications push
7. Messagerie (fil par match, MP, non-lus, signaler / bloquer)
8. Présences + score de fiabilité
9. Stats admin + modération
10. Passe finale : design, textes, tests sur téléphone

## Décisions validées
- Connexion : **Google en principal**, lien magique en secours (emails Supabase gratuits très limités).
- Ville du joueur : **liste fixe de communes** autour d'Angers (table `cities`, lat/lng), pas de géocodage.
- Fiabilité : un joueur sans match affiche **« Nouveau »** ; désistement après H-3 = absence.
- Admin : l'utilisateur unique, via `profiles.is_admin` (mis à `true` à la main dans Supabase, non modifiable par l'appli).
- Base de données : les migrations SQL vivent dans `supabase/migrations/` et sont exécutées à la main dans le SQL Editor (pas de CLI payante ni de mot de passe DB à partager).
- Niveau/poste par sport dans `player_sports` (multisport), profil commun dans `profiles`.
- Suppression de compte : RPC `delete_my_account()` (security definer), sans clé secrète.

## Repères techniques
- Next.js **16** : le middleware s'appelle **`proxy.ts`** (`src/proxy.ts`). Lire `node_modules/next/dist/docs/` avant d'utiliser une API inconnue.
- Tailwind 4 via `@tailwindcss/turbopack` (règle `turbopack.rules` dans `next.config.ts` : ne pas l'écraser).
- Production : https://matchy-wigk.vercel.app — Supabase : projet `kacvsgwuvmievgvmtqdi` (région UE).

- **Droits explicites** : ce projet Supabase ne donne aucun droit par défaut sur les nouvelles tables. Chaque migration qui crée une table doit inclure ses `grant` (voir `0002_grants.sql`), en plus des règles RLS.
