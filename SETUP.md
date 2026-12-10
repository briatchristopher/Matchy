# Mise en route : Supabase + GitHub + Vercel (gratuit, sans carte bancaire)

Ces trois comptes sont gratuits et aucun ne demande de carte bancaire pour l'offre gratuite.
**Si une page te demande une carte, arrête-toi et dis-le-moi.**

## 1. Supabase (base de données)
1. Va sur https://supabase.com → **Start your project** → connecte-toi avec GitHub (ou un email).
2. **New project** :
   - Organization : plan **Free**.
   - Name : `matchy`.
   - Database password : clique « Generate », garde-le dans un gestionnaire de mots de passe (ne me l'envoie pas).
   - Region : **West EU (Paris)** — au plus près d'Angers, et les données restent dans l'UE (RGPD).
3. Attends ~2 minutes que le projet soit prêt.
4. **Project Settings → API Keys**. Il te faut deux valeurs :
   - l'**URL du projet** (`https://xxxx.supabase.co`, aussi dans *Project Settings → Data API*),
   - la **Publishable key** (`sb_publishable_...`). Elle est faite pour être publique, protégée par les règles de sécurité de la base.
   - ⚠️ Ne copie **pas** encore la *Secret key*. On en aura besoin plus tard, uniquement côté serveur.
5. À la racine du projet, copie `.env.example` en `.env.local` et colle l'URL et la Publishable key.
6. Lance `npm run dev` puis ouvre http://localhost:3000 : en bas de page, tu dois voir **« Base de données : connectée ✓ »**.

## 2. GitHub (dépôt du code)
1. Sur https://github.com → **New repository** → nom `matchy`, **Private**, sans README.
2. Envoie-moi juste l'URL du dépôt (ex. `https://github.com/toi/matchy`) : je le relie et je pousse le code.

## 3. Vercel (mise en ligne)
1. Sur https://vercel.com → **Sign up** avec GitHub → choisis le plan **Hobby**.
2. **Add New → Project** → importe le dépôt `matchy`.
3. Avant **Deploy**, ouvre **Environment Variables** et ajoute :
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
4. **Deploy**. Tu obtiens une adresse en `https://matchy-xxxx.vercel.app`.
5. Sur ton téléphone, ouvre cette adresse :
   - Android (Chrome) : menu ⋮ → **Installer l'application**.
   - iPhone (Safari) : bouton Partager → **Sur l'écran d'accueil**.

Ensuite, chaque `git push` met le site à jour automatiquement.
