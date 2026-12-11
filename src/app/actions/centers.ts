"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/auth";

export type CenterFormState = { error?: string; saved?: boolean };

async function assertAdmin() {
  const profile = await getProfile();
  if (!profile?.is_admin) throw new Error("forbidden");
}

/**
 * Coordonnées GPS d'une adresse via Nominatim (OpenStreetMap) : gratuit, sans clé.
 * Usage admin ponctuel uniquement (politique d'usage : 1 requête/s max, User-Agent identifié).
 */
export async function geocodeAddress(
  address: string,
): Promise<{ lat: number; lng: number; label: string } | { error: string }> {
  await assertAdmin();
  const q = address.trim();
  if (q.length < 5) return { error: "Adresse trop courte." };
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "1");
  url.searchParams.set("countrycodes", "fr");
  url.searchParams.set("q", q);
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "Matchy/1.0 (+https://matchy-wigk.vercel.app)", "Accept-Language": "fr" },
      cache: "no-store",
    });
    if (!res.ok) return { error: "Service de carte indisponible, réessaie dans un instant." };
    const [hit] = (await res.json()) as { lat: string; lon: string; display_name: string }[];
    if (!hit) return { error: "Adresse introuvable. Essaie avec la ville et le code postal." };
    return { lat: Number(hit.lat), lng: Number(hit.lon), label: hit.display_name };
  } catch {
    return { error: "Service de carte injoignable." };
  }
}

export async function saveCenter(_prev: CenterFormState, formData: FormData): Promise<CenterFormState> {
  await assertAdmin();
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim();
  const cityId = String(formData.get("city_id") ?? "") || null;
  const lat = Number(String(formData.get("lat") ?? "").replace(",", "."));
  const lng = Number(String(formData.get("lng") ?? "").replace(",", "."));
  const bookingUrl = String(formData.get("booking_url") ?? "").trim() || null;

  if (name.length < 2) return { error: "Nom du centre manquant." };
  if (address.length < 5) return { error: "Adresse manquante." };
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < 46 || lat > 49 || lng < -2 || lng > 1)
    return { error: "Coordonnées GPS invalides (le centre doit être autour d'Angers)." };
  if (bookingUrl && !bookingUrl.startsWith("https://"))
    return { error: "Le lien de réservation doit commencer par https://" };

  const supabase = await createClient();
  const row = { name, address, city_id: cityId, lat, lng, booking_url: bookingUrl };
  const { error } = id
    ? await supabase.from("centers").update(row).eq("id", id)
    : await supabase.from("centers").insert(row);
  if (error) return { error: "Enregistrement impossible." };

  revalidatePath("/admin/centres");
  revalidatePath("/annonces/nouvelle");
  return { saved: true };
}

export async function setCenterActive(id: string, isActive: boolean) {
  await assertAdmin();
  const supabase = await createClient();
  await supabase.from("centers").update({ is_active: isActive }).eq("id", id);
  revalidatePath("/admin/centres");
  revalidatePath("/annonces/nouvelle");
}
