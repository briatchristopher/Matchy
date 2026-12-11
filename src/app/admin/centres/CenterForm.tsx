"use client";

import { startTransition, useActionState, useState, useTransition } from "react";
import { geocodeAddress, saveCenter, setCenterActive, type CenterFormState } from "@/app/actions/centers";
import type { Center } from "@/lib/listings";

type City = { id: string; name: string; postal_code: string };

export function CenterForm({ center, cities }: { center?: Center; cities: City[] }) {
  const [state, formAction, pending] = useActionState(saveCenter, {} as CenterFormState);
  const [address, setAddress] = useState(center?.address ?? "");
  const [lat, setLat] = useState(center ? String(center.lat) : "");
  const [lng, setLng] = useState(center ? String(center.lng) : "");
  const [geo, setGeo] = useState<string | null>(null);
  const [geoPending, startGeo] = useTransition();

  function findCoordinates() {
    setGeo(null);
    startGeo(async () => {
      const res = await geocodeAddress(address);
      if ("error" in res) return setGeo(`⚠️ ${res.error}`);
      setLat(res.lat.toFixed(6));
      setLng(res.lng.toFixed(6));
      setGeo(`📍 ${res.label}`);
    });
  }

  const mapUrl =
    lat && lng ? `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=18/${lat}/${lng}` : null;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => formAction(data));
      }}
      className="space-y-3 text-sm"
    >
      {center && <input type="hidden" name="id" value={center.id} />}
      <Input label="Nom" name="name" defaultValue={center?.name} placeholder="UrbanSoccer Angers" required />
      <label className="block">
        <span className="mb-1 block font-semibold">Adresse</span>
        <input
          name="address"
          required
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="331 avenue du Général Patton, 49000 Angers"
          className={inputClass}
        />
      </label>
      <button
        type="button"
        onClick={findCoordinates}
        disabled={geoPending || address.trim().length < 5}
        className="rounded-xl bg-sport-soft px-3 py-2 font-semibold text-sport-dark disabled:opacity-50"
      >
        {geoPending ? "Recherche…" : "Trouver les coordonnées GPS"}
      </button>
      {geo && <p className="text-xs text-foreground/70">{geo}</p>}
      <div className="grid grid-cols-2 gap-2">
        <label className="block">
          <span className="mb-1 block font-semibold">Latitude</span>
          <input name="lat" required inputMode="decimal" value={lat} onChange={(e) => setLat(e.target.value)} className={inputClass} />
        </label>
        <label className="block">
          <span className="mb-1 block font-semibold">Longitude</span>
          <input name="lng" required inputMode="decimal" value={lng} onChange={(e) => setLng(e.target.value)} className={inputClass} />
        </label>
      </div>
      {mapUrl && (
        <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="inline-block text-xs text-sport-dark underline">
          Vérifier la position sur OpenStreetMap
        </a>
      )}
      <label className="block">
        <span className="mb-1 block font-semibold">Commune</span>
        <select name="city_id" defaultValue={center?.city_id ?? ""} className={inputClass}>
          <option value="">—</option>
          {cities.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <Input
        label="Lien de réservation (optionnel)"
        name="booking_url"
        type="url"
        defaultValue={center?.booking_url ?? ""}
        placeholder="https://…"
      />
      {state.error && <p className="text-red-700">{state.error}</p>}
      {state.saved && <p className="font-semibold text-sport-dark">✅ Enregistré</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-sport px-3 py-3 font-bold text-white disabled:opacity-60"
      >
        {pending ? "Enregistrement…" : center ? "Enregistrer" : "Ajouter le centre"}
      </button>
    </form>
  );
}

export function ToggleCenter({ id, isActive }: { id: string; isActive: boolean }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => start(() => setCenterActive(id, !isActive))}
      className="w-full text-sm text-foreground/60 underline"
    >
      {isActive ? "Désactiver ce centre (il ne sera plus proposé)" : "Réactiver ce centre"}
    </button>
  );
}

const inputClass =
  "w-full rounded-xl border border-foreground/15 bg-white px-3 py-2.5 text-base outline-none focus:border-sport focus:ring-2 focus:ring-sport/30";

function Input({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-1 block font-semibold">{label}</span>
      <input {...props} className={inputClass} />
    </label>
  );
}
