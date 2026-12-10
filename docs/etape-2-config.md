# Étape 2 — Configuration à faire dans Supabase et Google

Tout est gratuit. **Si une page demande une carte bancaire ou d'activer la facturation, arrête-toi et préviens-moi.**

## A. Créer les tables (Supabase, 1 minute)
1. Supabase → ton projet → **SQL Editor** → **New query**.
2. Colle **tout** le contenu de `supabase/migrations/0001_profiles.sql`, puis clique sur **Run**.
3. Tu dois voir « Success. No rows returned ».
4. Vérifie dans **Table Editor** : les tables `sports` (1 ligne), `cities` (20 lignes), `profiles` et `player_sports` doivent apparaître.

## B. Adresses de redirection (Supabase)
**Authentication → URL Configuration** :
- **Site URL** : `https://matchy-wigk.vercel.app`
- **Redirect URLs** → *Add URL*, ajoute ces deux adresses :
  - `https://matchy-wigk.vercel.app/**`
  - `http://localhost:3000/**`

## C. Connexion Google (Google Cloud, environ 10 minutes)
1. Va sur https://console.cloud.google.com et connecte-toi avec ton compte Google.
2. Crée un projet nommé `Matchy`. **N'active pas la facturation** : elle n'est pas nécessaire.
3. **APIs & Services → OAuth consent screen** (ou « Google Auth Platform ») :
   - App name : `Matchy`, User support email : le tien.
   - Audience : **External**.
   - Contact email : le tien.
   - Accepte et crée.
4. **Clients → Create client** :
   - Application type : **Web application**, Name : `Matchy`.
   - **Authorized JavaScript origins** : `https://matchy-wigk.vercel.app` et `http://localhost:3000`.
   - **Authorized redirect URIs** : `https://kacvsgwuvmievgvmtqdi.supabase.co/auth/v1/callback`.
   - Clique sur **Create**. Google affiche un **Client ID** et un **Client secret**.
5. Retourne dans Supabase → **Authentication → Sign In / Providers → Google** :
   - Active Google.
   - Colle le Client ID et le Client secret, puis enregistre.
   - Le Client secret ne doit être collé que dans Supabase. Ne me l'envoie pas.
6. Tant que l'appli est « en test » chez Google, seuls les comptes ajoutés dans **Audience → Test users** peuvent se connecter avec Google. Ajoute le tien pour l'instant. On publiera l'appli (gratuit) avant le lancement.

## D. Tester
- Sur https://matchy-wigk.vercel.app (ou en local) : clique sur **Je veux jouer**, puis **Continuer avec Google**.
- Tu arrives sur « Bienvenue dans l'équipe » : remplis ton profil, coche la case 18 ans et valide.
- Tu arrives sur « Salut … ». Touche ton avatar en haut à droite : tu peux modifier ton profil, ajouter une photo et te déconnecter.
- Lien magique : rentre ton email.
  - Avec les emails gratuits de Supabase, seules les adresses de l'équipe du projet Supabase reçoivent le lien.
  - La limite est de quelques envois par heure.
  - Le lien doit être ouvert **sur le même appareil** que celui où tu l'as demandé.
