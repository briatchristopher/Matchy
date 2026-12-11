"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { parisToDate } from "@/lib/datetime";
import { DEFAULT_SPORT_ID } from "@/lib/player";

export type ListingFormState = {
  error?: string;
  fieldErrors?: Partial<
    Record<"center_id" | "starts_at" | "spots_needed" | "level" | "price" | "note" | "whatsapp_url", string>
  >;
};

const MAX_DAYS_AHEAD = 30;

/** Accepte un lien d'invitation WhatsApp et le nettoie (sans paramètres). */
function normalizeWhatsapp(raw: string): string | null | "invalid" {
  const v = raw.trim();
  if (!v) return null;
  const m = v.match(/^(?:https?:\/\/)?chat\.whatsapp\.com\/(?:invite\/)?([A-Za-z0-9]+)/);
  return m ? `https://chat.whatsapp.com/${m[1]}` : "invalid";
}

export async function createListing(
  _prev: ListingFormState,
  formData: FormData,
): Promise<ListingFormState> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/connexion");

  const centerId = String(formData.get("center_id") ?? "");
  const date = String(formData.get("date") ?? "");
  const time = String(formData.get("time") ?? "");
  const duration = Number(formData.get("duration_min") ?? 60);
  const spots = Number(formData.get("spots_needed"));
  const levelMin = Number(formData.get("level_min"));
  const levelMax = Number(formData.get("level_max"));
  const priceRaw = String(formData.get("price") ?? "").trim().replace(",", ".");
  const note = String(formData.get("note") ?? "").trim();
  const whatsapp = normalizeWhatsapp(String(formData.get("whatsapp_url") ?? ""));

  const fe: ListingFormState["fieldErrors"] = {};
  if (!centerId) fe.center_id = "Choisis le centre.";

  const startsAt = parisToDate(date, time);
  if (!startsAt) fe.starts_at = "Indique la date et l'heure.";
  else if (startsAt.getTime() < Date.now() + 10 * 60_000)
    fe.starts_at = "Le match doit être dans le futur (au moins 10 min).";
  else if (startsAt.getTime() > Date.now() + MAX_DAYS_AHEAD * 86_400_000)
    fe.starts_at = `Pas plus de ${MAX_DAYS_AHEAD} jours à l'avance.`;

  if (!Number.isInteger(spots) || spots < 1 || spots > 9) fe.spots_needed = "Entre 1 et 9 joueurs.";
  if (![levelMin, levelMax].every((l) => Number.isInteger(l) && l >= 1 && l <= 5) || levelMin > levelMax)
    fe.level = "Fourchette de niveau invalide.";

  let priceCents: number | null = null;
  if (priceRaw) {
    const p = Number(priceRaw);
    if (!Number.isFinite(p) || p < 0 || p > 50) fe.price = "Prix entre 0 et 50 €.";
    else priceCents = Math.round(p * 100);
  }
  if (note.length > 280) fe.note = "280 caractères max.";
  if (whatsapp === "invalid") fe.whatsapp_url = "Colle un lien d'invitation chat.whatsapp.com.";

  if (Object.keys(fe).length > 0) return { fieldErrors: fe };

  const { data, error } = await supabase
    .from("listings")
    .insert({
      sport_id: DEFAULT_SPORT_ID,
      organizer_id: auth.user.id,
      center_id: centerId,
      starts_at: startsAt!.toISOString(),
      duration_min: [60, 90, 120].includes(duration) ? duration : 60,
      spots_needed: spots,
      level_min: levelMin,
      level_max: levelMax,
      price_cents: priceCents,
      note: note || null,
      whatsapp_url: whatsapp === "invalid" ? null : whatsapp,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { error: "Impossible de publier l'annonce. Vérifie que ton compte est actif et réessaie." };
  }

  revalidatePath("/");
  redirect(`/annonces/${data.id}?publiee=1`);
}

export async function cancelListing(listingId: string): Promise<{ error?: string }> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/connexion");

  const { error, count } = await supabase
    .from("listings")
    .update({ status: "cancelled" }, { count: "exact" })
    .eq("id", listingId)
    .eq("organizer_id", auth.user.id)
    .in("status", ["open", "full"]);
  if (error || !count) return { error: "Impossible d'annuler cette annonce." };

  revalidatePath("/");
  revalidatePath(`/annonces/${listingId}`);
  return {};
}
