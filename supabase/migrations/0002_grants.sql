-- =====================================================================
-- Matchy — migration 0002 : droits d'accès explicites
-- Les projets Supabase récents ne donnent plus de droits automatiques
-- sur les nouvelles tables : on les accorde ici, au plus juste.
-- Les règles RLS de 0001 restent le filtre ligne par ligne.
-- =====================================================================

grant usage on schema public to anon, authenticated;

-- Référentiels : lisibles par tout le monde (même non connecté)
grant select on public.sports, public.cities to anon, authenticated;

-- Profils : lecture pour les connectés uniquement (insert/update par colonne déjà accordés en 0001)
grant select on public.profiles to authenticated;

-- Niveaux par sport : le joueur gère les siens (RLS)
grant select, insert, update, delete on public.player_sports to authenticated;
