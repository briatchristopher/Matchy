-- =====================================================================
-- Matchy — migration 0001 : sports, villes, profils, photos
-- À coller dans Supabase > SQL Editor > New query, puis "Run".
-- Ré-exécutable sans risque (idempotent).
-- =====================================================================

-- ---------- Sports (architecture multisport, seul le foot à 5 est actif) ----------
create table if not exists public.sports (
  id          text primary key,                    -- ex. 'foot5', 'padel', 'running'
  name        text not null,                       -- nom affiché
  short_label text not null,                       -- sous le logo : 'foot'
  color       text not null,                       -- couleur du sport
  criterion   text not null default 'level'        -- 'level' (1–5) ou 'pace' (allure, sports d'endurance)
              check (criterion in ('level', 'pace')),
  team_size   int,                                 -- 5 pour le foot à 5
  is_active   boolean not null default false,
  created_at  timestamptz not null default now()
);

insert into public.sports (id, name, short_label, color, criterion, team_size, is_active)
values ('foot5', 'Foot à 5', 'foot', '#16a34a', 'level', 5, true)
on conflict (id) do nothing;

-- ---------- Communes (le joueur choisit sa ville, jamais sa position GPS) ----------
create table if not exists public.cities (
  id          text primary key,                    -- slug, ex. 'angers'
  name        text not null,
  postal_code text not null,
  lat         double precision not null,
  lng         double precision not null
);

insert into public.cities (id, name, postal_code, lat, lng) values
  ('angers',                    'Angers',                     '49000', 47.4784, -0.5632),
  ('avrille',                   'Avrillé',                    '49240', 47.5069, -0.5886),
  ('beaucouze',                 'Beaucouzé',                  '49070', 47.4747, -0.6339),
  ('bouchemaine',               'Bouchemaine',                '49080', 47.4219, -0.6094),
  ('brain-sur-l-authion',       'Brain-sur-l''Authion (Loire-Authion)', '49800', 47.4417, -0.4075),
  ('briollay',                  'Briollay',                   '49125', 47.5664, -0.5047),
  ('brissac-loire-aubance',     'Brissac Loire Aubance',      '49320', 47.3536, -0.4483),
  ('chalonnes-sur-loire',       'Chalonnes-sur-Loire',        '49290', 47.3497, -0.7614),
  ('ecouflant',                 'Écouflant',                  '49000', 47.5306, -0.5272),
  ('le-lion-d-angers',          'Le Lion-d''Angers',          '49220', 47.6283, -0.7144),
  ('les-ponts-de-ce',           'Les Ponts-de-Cé',            '49130', 47.4236, -0.5253),
  ('montreuil-juigne',          'Montreuil-Juigné',           '49460', 47.5275, -0.6122),
  ('murs-erigne',               'Mûrs-Érigné',                '49610', 47.4003, -0.5522),
  ('saint-barthelemy-d-anjou',  'Saint-Barthélemy-d''Anjou',  '49124', 47.4675, -0.4953),
  ('saint-lambert-la-potherie', 'Saint-Lambert-la-Potherie',  '49070', 47.4825, -0.6772),
  ('saint-leger-de-linieres',   'Saint-Léger-de-Linières',    '49070', 47.4569, -0.6878),
  ('sainte-gemmes-sur-loire',   'Sainte-Gemmes-sur-Loire',    '49130', 47.4239, -0.5578),
  ('seiches-sur-le-loir',       'Seiches-sur-le-Loir',        '49140', 47.5744, -0.3561),
  ('trelaze',                   'Trélazé',                    '49800', 47.4458, -0.4664),
  ('verrieres-en-anjou',        'Verrières-en-Anjou',         '49112', 47.5175, -0.4797)
on conflict (id) do nothing;

-- ---------- Profils joueurs ----------
-- Aucune adresse, aucun téléphone, aucun email ici (l'email reste dans auth.users, jamais exposé).
create table if not exists public.profiles (
  id                 uuid primary key references auth.users (id) on delete cascade,
  first_name         text not null check (char_length(trim(first_name)) between 1 and 30),
  avatar_path        text,                                          -- chemin dans le bucket 'avatars'
  city_id            text not null references public.cities (id),
  radius_km          int  not null default 10 check (radius_km between 1 and 50),
  adult_confirmed_at timestamptz not null,                          -- case « J'ai 18 ans ou plus »
  is_admin           boolean not null default false,
  suspended_at       timestamptz,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

-- Niveau et poste par sport (un joueur pourra faire plusieurs sports plus tard)
create table if not exists public.player_sports (
  user_id    uuid not null references public.profiles (id) on delete cascade,
  sport_id   text not null references public.sports (id),
  level      int  check (level between 1 and 5),                    -- sports à niveau
  position   text check (position in ('gardien', 'defenseur', 'milieu', 'attaquant', 'peu_importe')),
  pace       numeric,                                               -- sports d'endurance (plus tard)
  created_at timestamptz not null default now(),
  primary key (user_id, sport_id)
);

-- updated_at automatique
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

-- ---------- Sécurité : Row Level Security ----------
alter table public.sports        enable row level security;
alter table public.cities        enable row level security;
alter table public.profiles      enable row level security;
alter table public.player_sports enable row level security;

-- Sports et villes : lecture pour tous, écriture réservée au tableau de bord Supabase
drop policy if exists "sports lisibles" on public.sports;
create policy "sports lisibles" on public.sports for select using (true);

drop policy if exists "villes lisibles" on public.cities;
create policy "villes lisibles" on public.cities for select using (true);

-- Profils : lisibles par les joueurs connectés, chacun ne modifie que le sien
drop policy if exists "profils lisibles par les connectés" on public.profiles;
create policy "profils lisibles par les connectés" on public.profiles
  for select to authenticated using (true);

drop policy if exists "je crée mon profil" on public.profiles;
create policy "je crée mon profil" on public.profiles
  for insert to authenticated with check (id = (select auth.uid()));

drop policy if exists "je modifie mon profil" on public.profiles;
create policy "je modifie mon profil" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Un joueur ne peut PAS se donner les droits admin ni lever une suspension :
-- on limite les colonnes modifiables.
revoke insert, update on public.profiles from anon, authenticated;
grant insert (id, first_name, avatar_path, city_id, radius_km, adult_confirmed_at)
  on public.profiles to authenticated;
grant update (first_name, avatar_path, city_id, radius_km)
  on public.profiles to authenticated;

drop policy if exists "niveaux lisibles par les connectés" on public.player_sports;
create policy "niveaux lisibles par les connectés" on public.player_sports
  for select to authenticated using (true);

drop policy if exists "je gère mes sports" on public.player_sports;
create policy "je gère mes sports" on public.player_sports
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- ---------- Photos de profil (Storage) ----------
-- Bucket public en lecture (photos déjà compressées), 300 Ko max, images uniquement.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 307200, array['image/webp', 'image/jpeg'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Chaque joueur n'écrit que dans son dossier : avatars/<son id>/...
drop policy if exists "avatar : j'ajoute le mien" on storage.objects;
create policy "avatar : j'ajoute le mien" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "avatar : je remplace le mien" on storage.objects;
create policy "avatar : je remplace le mien" on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "avatar : je supprime le mien" on storage.objects;
create policy "avatar : je supprime le mien" on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "avatar : je liste le mien" on storage.objects;
create policy "avatar : je liste le mien" on storage.objects
  for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- ---------- Suppression de compte (RGPD) ----------
-- Supprime l'utilisateur connecté ; le profil et ses données suivent en cascade.
-- Les photos sont supprimées juste avant par l'appli via l'API Storage.
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
