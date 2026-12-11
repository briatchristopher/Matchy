import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getCities } from "@/lib/auth";
import type { Center } from "@/lib/listings";
import { CenterForm, ToggleCenter } from "./CenterForm";

export const metadata = { title: "Centres — Admin Matchy" };

export default async function AdminCentersPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("centers")
    .select("id, name, address, city_id, lat, lng, booking_url, is_active")
    .order("is_active", { ascending: false })
    .order("name");
  const centers = (data as Center[]) ?? [];
  const cities = await getCities();

  return (
    <>
      <Link href="/" className="text-sm text-foreground/60">
        ← Accueil
      </Link>
      <h1 className="mb-6 mt-2 text-2xl font-black">Centres</h1>

      <div className="space-y-3">
        {centers.map((c) => (
          <details
            key={c.id}
            className={`rounded-2xl border border-foreground/10 bg-white ${c.is_active ? "" : "opacity-60"}`}
          >
            <summary className="cursor-pointer list-none p-4">
              <span className="flex items-center justify-between gap-2">
                <span className="font-bold">{c.name}</span>
                <span className="text-xs text-foreground/50">{c.is_active ? "Actif" : "Désactivé"} ▾</span>
              </span>
              <span className="block text-sm text-foreground/60">{c.address}</span>
            </summary>
            <div className="space-y-4 border-t border-foreground/10 p-4">
              <CenterForm center={c} cities={cities} />
              <ToggleCenter id={c.id} isActive={c.is_active} />
            </div>
          </details>
        ))}
        {centers.length === 0 && <p className="text-sm text-foreground/60">Aucun centre pour l&apos;instant.</p>}
      </div>

      <section className="mt-10">
        <h2 className="mb-3 text-lg font-bold">Ajouter un centre</h2>
        <div className="rounded-2xl border border-foreground/10 bg-white p-4">
          <CenterForm cities={cities} />
        </div>
      </section>
    </>
  );
}
