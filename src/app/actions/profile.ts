"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { DEFAULT_SPORT_ID, POSITIONS, RADIUS_OPTIONS } from "@/lib/player";

export type ProfileFormState = {
  error?: string;
  fieldErrors?: Partial<Record<"first_name" | "city_id" | "level" | "position" | "radius_km" | "adult", string>>;
  saved?: boolean;
};

const POSITION_IDS: readonly string[] = POSITIONS.map((p) => p.id);

/** Création (première fois) ou mise à jour du profil joueur. */
export async function saveProfile(
  _prev: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const user = auth.user;
  if (!user) redirect("/connexion");

  const firstName = String(formData.get("first_name") ?? "").trim();
  const cityId = String(formData.get("city_id") ?? "");
  const level = Number(formData.get("level"));
  const position = String(formData.get("position") ?? "");
  const radius = Number(formData.get("radius_km"));
  const adult = formData.get("adult") === "on";
  const rawAvatar = String(formData.get("avatar_path") ?? "");
  // la photo doit être dans le dossier du joueur
  const avatarPath = rawAvatar && rawAvatar.startsWith(`${user.id}/`) ? rawAvatar : null;

  const fieldErrors: ProfileFormState["fieldErrors"] = {};
  if (firstName.length < 1 || firstName.length > 30) fieldErrors.first_name = "Ton prénom (30 caractères max).";
  if (!cityId) fieldErrors.city_id = "Choisis ta ville.";
  if (!Number.isInteger(level) || level < 1 || level > 5) fieldErrors.level = "Choisis ton niveau.";
  if (!POSITION_IDS.includes(position)) fieldErrors.position = "Choisis un poste.";
  if (!(RADIUS_OPTIONS as readonly number[]).includes(radius)) fieldErrors.radius_km = "Rayon invalide.";

  const { data: existing } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();
  const isNew = !existing;
  if (isNew && !adult) fieldErrors.adult = "Matchy est réservé aux personnes majeures.";

  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  const fields = {
    first_name: firstName,
    avatar_path: avatarPath,
    city_id: cityId,
    radius_km: radius,
  };

  const { error: profileError } = isNew
    ? await supabase
        .from("profiles")
        .insert({ id: user.id, ...fields, adult_confirmed_at: new Date().toISOString() })
    : await supabase.from("profiles").update(fields).eq("id", user.id);
  if (profileError) return { error: "Impossible d'enregistrer ton profil. Réessaie." };

  const { error: sportError } = await supabase.from("player_sports").upsert({
    user_id: user.id,
    sport_id: DEFAULT_SPORT_ID,
    level,
    position,
  });
  if (sportError) return { error: "Impossible d'enregistrer ton niveau. Réessaie." };

  await cleanupOldAvatars(supabase, user.id, avatarPath);

  revalidatePath("/", "layout");
  if (isNew) redirect("/");
  return { saved: true };
}

/** Supprime les anciennes photos du joueur (on ne garde que la photo actuelle). */
async function cleanupOldAvatars(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  keep: string | null,
) {
  const { data: files } = await supabase.storage.from("avatars").list(userId);
  const toRemove = (files ?? [])
    .map((f) => `${userId}/${f.name}`)
    .filter((path) => path !== keep);
  if (toRemove.length > 0) await supabase.storage.from("avatars").remove(toRemove);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}

/** RGPD : supprime les photos, puis le compte (le profil suit en cascade). */
export async function deleteAccount(): Promise<{ error?: string }> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const user = auth.user;
  if (!user) redirect("/connexion");

  await cleanupOldAvatars(supabase, user.id, null);
  const { error } = await supabase.rpc("delete_my_account");
  if (error) return { error: "La suppression a échoué. Réessaie ou contacte-nous." };

  await supabase.auth.signOut({ scope: "local" });
  revalidatePath("/", "layout");
  redirect("/?compte=supprime");
}
