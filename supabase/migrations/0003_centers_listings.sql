-- =====================================================================
-- Matchy — migration 0003 : centres et annonces « Il nous manque X joueurs »
-- À coller dans Supabase > SQL Editor > New query, puis "Run".
-- Ré-exécutable sans risque.
-- =====================================================================

-- ---------- Est-ce que l'utilisateur connecté est admin ? ----------
-- security definer : lit profiles sans dépendre des règles RLS (évite les boucles).
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select p.is_admin from public.profiles p where p.id = auth.uid()),
    false
  );
$$;
grant execute on function public.is_admin() to authenticated;

-- Le joueur connecté a-t-il un profil actif (pas suspendu) ?
create or replace function public.is_active_player() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.suspended_at is null
  );
$$;
grant execute on function public.is_active_player() to authenticated;

-- ---------- Centres / terrains (gérés par l'admin) ----------
create table if not exists public.centers (
  id          uuid primary key default gen_random_uuid(),
  sport_id    text not null default 'foot5' references public.sports (id),
  name        text not null check (char_length(trim(name)) between 2 and 80),
  address     text not null check (char_length(trim(address)) between 5 and 200),
  city_id     text references public.cities (id),
  lat         double precision not null check (lat between -90 and 90),
  lng         double precision not null check (lng between -180 and 180),
  booking_url text check (booking_url is null or booking_url ~ '^https://'),
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

drop trigger if exists centers_touch on public.centers;
create trigger centers_touch before update on public.centers
  for each row execute function public.touch_updated_at();

alter table public.centers enable row level security;

drop policy if exists "centres lisibles" on public.centers;
create policy "centres lisibles" on public.centers
  for select to authenticated using (is_active or public.is_admin());

drop policy if exists "admin gère les centres" on public.centers;
create policy "admin gère les centres" on public.centers
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

grant select, insert, update on public.centers to authenticated;

-- Centre de départ (coordonnées approximatives : à vérifier / corriger dans l'admin)
insert into public.centers (id, name, address, city_id, lat, lng, booking_url)
values (
  '00000000-0000-4000-8000-000000000001',
  'UrbanSoccer Angers',
  '331 avenue du Général Patton, 49000 Angers',
  'angers', 47.4905, -0.5875,
  'https://www.urbansoccer.fr/centres/angers/'
)
on conflict (id) do nothing;

-- ---------- Annonces « Il nous manque X joueurs » ----------
create table if not exists public.listings (
  id             uuid primary key default gen_random_uuid(),
  sport_id       text not null default 'foot5' references public.sports (id),
  organizer_id   uuid not null references public.profiles (id) on delete cascade,
  center_id      uuid not null references public.centers (id),
  starts_at      timestamptz not null,
  duration_min   int not null default 60 check (duration_min between 30 and 180),
  spots_needed   int not null check (spots_needed between 1 and 9),   -- joueurs manquants
  level_min      int not null check (level_min between 1 and 5),
  level_max      int not null check (level_max between 1 and 5),
  price_cents    int check (price_cents is null or price_cents between 0 and 5000), -- indicatif, payé sur place
  note           text check (note is null or char_length(note) <= 280),
  whatsapp_url   text check (whatsapp_url is null or whatsapp_url ~ '^https://chat\.whatsapp\.com/[A-Za-z0-9]+$'),
  status         text not null default 'open'
                 check (status in ('open', 'full', 'cancelled', 'completed')),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  check (level_min <= level_max)
);

create index if not exists listings_upcoming_idx on public.listings (sport_id, status, starts_at);
create index if not exists listings_organizer_idx on public.listings (organizer_id, starts_at desc);

drop trigger if exists listings_touch on public.listings;
create trigger listings_touch before update on public.listings
  for each row execute function public.touch_updated_at();

alter table public.listings enable row level security;

-- Lecture : tous les joueurs connectés
drop policy if exists "annonces lisibles" on public.listings;
create policy "annonces lisibles" on public.listings
  for select to authenticated using (true);

-- Création : joueur actif, pour lui-même, dans le futur, sur un centre actif
drop policy if exists "je publie une annonce" on public.listings;
create policy "je publie une annonce" on public.listings
  for insert to authenticated
  with check (
    organizer_id = (select auth.uid())
    and public.is_active_player()
    and starts_at > now()
    and exists (select 1 from public.centers c where c.id = center_id and c.is_active)
  );

-- Modification : l'organisateur sur ses annonces (ou l'admin)
drop policy if exists "je modifie mon annonce" on public.listings;
create policy "je modifie mon annonce" on public.listings
  for update to authenticated
  using (organizer_id = (select auth.uid()) or public.is_admin())
  with check (organizer_id = (select auth.uid()) or public.is_admin());

-- Colonnes modifiables par l'appli (organizer_id et sport_id restent figés)
revoke insert, update on public.listings from anon, authenticated;
grant select on public.listings to authenticated;
grant insert (sport_id, organizer_id, center_id, starts_at, duration_min, spots_needed,
              level_min, level_max, price_cents, note, whatsapp_url)
  on public.listings to authenticated;
grant update (center_id, starts_at, duration_min, spots_needed, level_min, level_max,
              price_cents, note, whatsapp_url, status)
  on public.listings to authenticated;
