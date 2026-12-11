# Étape 3 — Centres et annonces : mise en route

## A. Créer les tables (Supabase → SQL Editor → New query → Run)
Colle le contenu de `supabase/migrations/0003_centers_listings.sql` puis clique sur **Run**.

## B. Te donner les droits admin (une seule fois)
Dans le SQL Editor, colle la requête ci-dessous en remplaçant `TON_EMAIL` par l'adresse de ton compte Matchy, puis clique sur **Run** :

```sql
update public.profiles
set is_admin = true
where id = (select id from auth.users where email = 'TON_EMAIL');
```

Tu dois voir `Success. 1 row affected`. Personne ne peut se donner ce droit depuis l'appli.

## C. Tester
1. **Admin des centres**
   - Recharge l'accueil : un lien « Admin · Gérer les centres » apparaît en bas de page.
   - Ouvre « UrbanSoccer Angers » et clique sur **Trouver les coordonnées GPS**.
   - Vérifie la position avec le lien OpenStreetMap, puis clique sur **Enregistrer**.
     Les coordonnées de départ sont approximatives.
   - Ajoute les autres centres que tu connais (par exemple Angers SCO Footsal).
2. **Publier une annonce**
   - Sur l'accueil, appuie sur **Il nous manque du monde**.
   - Choisis le nombre de joueurs, le centre, la date et l'heure, le niveau et le prix, puis publie.
   - Tu arrives sur la page de l'annonce, avec « C'est en ligne ! 🎉 ».
3. **Partager** : le bouton « Partager l'annonce » ouvre le partage du téléphone (WhatsApp, SMS…).
4. **Annuler** : en bas de ta propre annonce, le lien « Annuler le match » l'annule.
5. **Mes annonces** : tes annonces à venir apparaissent sur l'accueil.
