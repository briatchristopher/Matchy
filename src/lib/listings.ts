import "server-only";
import { createClient } from "@/lib/supabase/server";

export type Center = {
  id: string;
  name: string;
  address: string;
  city_id: string | null;
  lat: number;
  lng: number;
  booking_url: string | null;
  is_active: boolean;
};

export type Listing = {
  id: string;
  sport_id: string;
  organizer_id: string;
  center_id: string;
  starts_at: string;
  duration_min: number;
  spots_needed: number;
  level_min: number;
  level_max: number;
  price_cents: number | null;
  note: string | null;
  whatsapp_url: string | null;
  status: "open" | "full" | "cancelled" | "completed";
  created_at: string;
  center: Pick<Center, "id" | "name" | "address" | "lat" | "lng" | "booking_url"> | null;
  organizer: { id: string; first_name: string; avatar_path: string | null } | null;
};

const LISTING_SELECT =
  "*, center:centers(id, name, address, lat, lng, booking_url), organizer:profiles(id, first_name, avatar_path)";

export async function getActiveCenters(): Promise<Center[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("centers")
    .select("id, name, address, city_id, lat, lng, booking_url, is_active")
    .eq("is_active", true)
    .order("name");
  return (data as Center[]) ?? [];
}

export async function getListing(id: string): Promise<Listing | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("listings").select(LISTING_SELECT).eq("id", id).maybeSingle();
  return (data as Listing) ?? null;
}

/** Annonces à venir publiées par le joueur. */
export async function getMyUpcomingListings(userId: string): Promise<Listing[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("listings")
    .select(LISTING_SELECT)
    .eq("organizer_id", userId)
    .in("status", ["open", "full"])
    .gte("starts_at", new Date(Date.now() - 2 * 3600_000).toISOString())
    .order("starts_at")
    .limit(10);
  return (data as Listing[]) ?? [];
}
