"use client";

import { startTransition, useActionState, useRef, useState } from "react";
import Image from "next/image";
import { saveProfile, type ProfileFormState } from "@/app/actions/profile";
import { createClient } from "@/lib/supabase/client";
import { compressAvatar } from "@/lib/image";
import { avatarUrl } from "@/lib/avatar";
import { DEFAULT_RADIUS_KM, LEVELS, POSITIONS, RADIUS_OPTIONS } from "@/lib/player";

type City = { id: string; name: string; postal_code: string };

type Props = {
  mode: "create" | "edit";
  userId: string;
  cities: City[];
  initial?: {
    first_name: string;
    avatar_path: string | null;
    city_id: string;
    radius_km: number;
    level: number | null;
    position: string | null;
  };
};

const initialState: ProfileFormState = {};

export function ProfileForm({ mode, userId, cities, initial }: Props) {
  const [state, formAction, pending] = useActionState(saveProfile, initialState);
  const [avatarPath, setAvatarPath] = useState(initial?.avatar_path ?? "");
  const [preview, setPreview] = useState<string | null>(avatarUrl(initial?.avatar_path));
  const [uploading, setUploading] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [level, setLevel] = useState<number | null>(initial?.level ?? null);
  const fileInput = useRef<HTMLInputElement>(null);
  const err = state.fieldErrors ?? {};

  async function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError(null);
    setUploading(true);
    try {
      const blob = await compressAvatar(file);
      const ext = blob.type === "image/webp" ? "webp" : "jpg";
      const path = `${userId}/${Date.now()}.${ext}`;
      const { error } = await createClient()
        .storage.from("avatars")
        .upload(path, blob, { contentType: blob.type, cacheControl: "31536000" });
      if (error) throw error;
      setAvatarPath(path);
      setPreview(URL.createObjectURL(blob));
    } catch {
      setPhotoError("Impossible d'utiliser cette photo. Essaie une autre image.");
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  return (
    <form
      // onSubmit plutôt que action={...} : React ne vide pas le formulaire en cas d'erreur
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => formAction(data));
      }}
      className="space-y-7"
    >
      <input type="hidden" name="avatar_path" value={avatarPath} />

      {/* Photo (optionnelle) */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          className="relative grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full bg-sport-soft text-3xl ring-2 ring-sport/30"
          aria-label="Choisir une photo de profil"
        >
          {preview ? (
            <Image src={preview} alt="" fill sizes="80px" className="object-cover" unoptimized />
          ) : (
            <span aria-hidden>📸</span>
          )}
        </button>
        <div className="text-sm">
          <p className="font-semibold">Photo de profil</p>
          <p className="text-foreground/60">Optionnelle. Visible des autres joueurs.</p>
          <div className="mt-1 flex gap-3">
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              className="font-semibold text-sport-dark underline"
              disabled={uploading}
            >
              {uploading ? "Envoi…" : preview ? "Changer" : "Ajouter"}
            </button>
            {preview && !uploading && (
              <button
                type="button"
                onClick={() => {
                  setAvatarPath("");
                  setPreview(null);
                }}
                className="text-foreground/60 underline"
              >
                Retirer
              </button>
            )}
          </div>
          {photoError && <p className="mt-1 text-red-700">{photoError}</p>}
        </div>
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={onPhoto}
        />
      </div>

      <Field label="Ton prénom" error={err.first_name}>
        <input
          name="first_name"
          required
          maxLength={30}
          autoComplete="given-name"
          defaultValue={initial?.first_name}
          placeholder="Karim"
          className={inputClass}
        />
      </Field>

      <Field label="Ton poste préféré" error={err.position}>
        <div className="grid grid-cols-2 gap-2">
          {POSITIONS.map((p) => (
            <label key={p.id} className={chipClass}>
              <input
                type="radio"
                name="position"
                value={p.id}
                required
                defaultChecked={(initial?.position ?? "peu_importe") === p.id}
                className="peer sr-only"
              />
              <span className={chipInnerClass}>
                <span aria-hidden>{p.emoji}</span> {p.label}
              </span>
            </label>
          ))}
        </div>
      </Field>

      <Field label="Ton niveau, sois honnête 😉" error={err.level}>
        <div className="grid grid-cols-5 gap-2">
          {LEVELS.map((l) => (
            <label key={l.value} className={chipClass}>
              <input
                type="radio"
                name="level"
                value={l.value}
                required
                defaultChecked={initial?.level === l.value}
                onChange={() => setLevel(l.value)}
                className="peer sr-only"
              />
              <span className={`${chipInnerClass} justify-center text-lg font-black`}>{l.value}</span>
            </label>
          ))}
        </div>
        <p className="mt-2 min-h-5 text-sm text-foreground/70">
          {level
            ? `${LEVELS[level - 1].label} — ${LEVELS[level - 1].hint}`
            : "1 = je découvre, 5 = crack"}
        </p>
      </Field>

      <Field label="Ta ville" error={err.city_id}>
        <select
          name="city_id"
          required
          defaultValue={initial?.city_id ?? ""}
          className={inputClass}
        >
          <option value="" disabled>
            Choisis ta commune
          </option>
          {cities.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.postal_code})
            </option>
          ))}
        </select>
        <p className="mt-1 text-xs text-foreground/60">
          On ne te géolocalise jamais : seule ta ville sert à trouver les matchs proches.
        </p>
      </Field>

      <Field label="Jusqu'où tu te déplaces ?" error={err.radius_km}>
        <select
          name="radius_km"
          defaultValue={String(initial?.radius_km ?? DEFAULT_RADIUS_KM)}
          className={inputClass}
        >
          {RADIUS_OPTIONS.map((r) => (
            <option key={r} value={r}>
              {r} km autour de chez moi
            </option>
          ))}
        </select>
      </Field>

      {mode === "create" && (
        <div>
          <label className="flex items-start gap-3 rounded-2xl border border-foreground/15 bg-white p-4 text-sm">
            <input type="checkbox" name="adult" required className="mt-0.5 h-5 w-5 accent-sport" />
            <span>
              Je certifie avoir <strong>18 ans ou plus</strong>.
            </span>
          </label>
          {err.adult && <p className="mt-1 text-sm text-red-700">{err.adult}</p>}
        </div>
      )}

      {state.error && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state.saved && (
        <p role="status" className="rounded-xl bg-sport-soft p-3 text-sm font-semibold text-sport-dark">
          ✅ C&apos;est enregistré !
        </p>
      )}

      <button
        type="submit"
        disabled={pending || uploading}
        className="w-full rounded-2xl bg-sport px-4 py-4 text-lg font-bold text-white shadow-sm active:scale-[0.99] disabled:opacity-60"
      >
        {pending ? "Enregistrement…" : mode === "create" ? "C'est parti ⚽" : "Enregistrer"}
      </button>
    </form>
  );
}

const inputClass =
  "w-full rounded-2xl border border-foreground/15 bg-white px-4 py-3.5 text-base outline-none focus:border-sport focus:ring-2 focus:ring-sport/30";
const chipClass = "cursor-pointer";
const chipInnerClass =
  "flex items-center gap-2 rounded-2xl border border-foreground/15 bg-white px-3 py-3 text-sm font-semibold transition peer-checked:border-sport peer-checked:bg-sport-soft peer-checked:text-sport-dark peer-focus-visible:ring-2 peer-focus-visible:ring-sport/40";

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset>
      <legend className="mb-2 font-bold">{label}</legend>
      {children}
      {error && <p className="mt-1 text-sm text-red-700">{error}</p>}
    </fieldset>
  );
}
