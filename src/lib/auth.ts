import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DEFAULT_SPORT_ID } from "@/lib/player";

export type Profile = {
  id: string;
  first_name: string;
  avatar_path: string | null;
  city_id: string;
  radius_km: number;
  is_admin: boolean;
  suspended_at: string | null;
  city: { name: string } | null;
  sport: { level: number | null; position: string | null } | null;
};

export type City = { id: string; name: string; postal_code: string };

/** Utilisateur connecté (vérifié auprès de Supabase), ou null. Une seule requête par rendu. */
export const getUser = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
});

/** Profil du joueur connecté (avec ville et niveau foot), ou null s'il n'a pas fini l'inscription. */
export const getProfile = cache(async (): Promise<Profile | null> => {
  const user = await getUser();
  if (!user) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select(
      "id, first_name, avatar_path, city_id, radius_km, is_admin, suspended_at, city:cities(name), player_sports(level, position, sport_id)",
    )
    .eq("id", user.id)
    .eq("player_sports.sport_id", DEFAULT_SPORT_ID)
    .maybeSingle();
  if (!data) return null;
  const { player_sports, ...rest } = data as unknown as Omit<Profile, "sport"> & {
    player_sports: { level: number | null; position: string | null }[];
  };
  return { ...rest, sport: player_sports?.[0] ?? null };
});

/** Pour les pages réservées : connecté ET profil complété, sinon redirection. */
export async function requireProfile(): Promise<Profile> {
  const user = await getUser();
  if (!user) redirect("/connexion");
  const profile = await getProfile();
  if (!profile) redirect("/bienvenue");
  return profile;
}

export async function getCities(): Promise<City[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("cities")
    .select("id, name, postal_code")
    .order("name");
  return data ?? [];
}


/** Pages admin : profil + is_admin, sinon retour à l'accueil. */
export async function requireAdmin(): Promise<Profile> {
  const profile = await requireProfile();
  if (!profile.is_admin) redirect("/");
  return profile;
}
