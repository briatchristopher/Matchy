"use client";

import { startTransition, useActionState, useState } from "react";
import { createListing, type ListingFormState } from "@/app/actions/listings";
import { LEVELS } from "@/lib/player";

type CenterOption = { id: string; name: string; address: string };

const initialState: ListingFormState = {};

export function ListingForm({
  centers,
  today,
  tomorrow,
  defaultLevel,
}: {
  centers: CenterOption[];
  today: string;
  tomorrow: string;
  defaultLevel: number;
}) {
  const [state, formAction, pending] = useActionState(createListing, initialState);
  const [date, setDate] = useState(today);
  const [spots, setSpots] = useState(2);
  const [levelMin, setLevelMin] = useState(Math.max(1, defaultLevel - 1));
  const [levelMax, setLevelMax] = useState(Math.min(5, defaultLevel + 1));
  const [note, setNote] = useState("");
  const fe = state.fieldErrors ?? {};

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => formAction(data));
      }}
      className="space-y-7"
    >
      {/* Combien ? */}
      <Field label="Il vous manque combien de joueurs ?" error={fe.spots_needed}>
        <div className="flex items-center justify-between rounded-2xl border border-foreground/15 bg-white p-2">
          <StepButton label="Un de moins" onClick={() => setSpots((s) => Math.max(1, s - 1))} disabled={spots <= 1}>
            −
          </StepButton>
          <div className="text-center">
            <span className="text-4xl font-black text-sport">{spots}</span>
            <span className="block text-xs text-foreground/60">joueur{spots > 1 ? "s" : ""}</span>
          </div>
          <StepButton label="Un de plus" onClick={() => setSpots((s) => Math.min(9, s + 1))} disabled={spots >= 9}>
            +
          </StepButton>
        </div>
        <input type="hidden" name="spots_needed" value={spots} />
      </Field>

      {/* Où ? */}
      <Field label="Où ?" error={fe.center_id}>
        {centers.length === 0 ? (
          <p className="rounded-2xl bg-foreground/5 p-4 text-sm">
            Aucun centre disponible pour l&apos;instant. Reviens bientôt !
          </p>
        ) : (
          <div className="space-y-2">
            {centers.map((c, i) => (
              <label key={c.id} className="block cursor-pointer">
                <input
                  type="radio"
                  name="center_id"
                  value={c.id}
                  required
                  defaultChecked={centers.length === 1 || i === 0}
                  className="peer sr-only"
                />
                <span className="block rounded-2xl border border-foreground/15 bg-white px-4 py-3 peer-checked:border-sport peer-checked:bg-sport-soft peer-focus-visible:ring-2 peer-focus-visible:ring-sport/40">
                  <span className="block font-semibold">{c.name}</span>
                  <span className="block text-xs text-foreground/60">{c.address}</span>
                </span>
              </label>
            ))}
          </div>
        )}
      </Field>

      {/* Quand ? */}
      <Field label="Quand ?" error={fe.starts_at}>
        <div className="mb-2 flex gap-2">
          {[
            { label: "Aujourd'hui", value: today },
            { label: "Demain", value: tomorrow },
          ].map((d) => (
            <button
              key={d.value}
              type="button"
              onClick={() => setDate(d.value)}
              className={`rounded-full border px-4 py-2 text-sm font-semibold ${
                date === d.value
                  ? "border-sport bg-sport-soft text-sport-dark"
                  : "border-foreground/15 bg-white"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-[1fr_auto] gap-2">
          <input
            type="date"
            name="date"
            required
            min={today}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={inputClass}
            aria-label="Date du match"
          />
          <input
            type="time"
            name="time"
            required
            step={900}
            defaultValue="20:00"
            className={inputClass}
            aria-label="Heure du match"
          />
        </div>
        <div className="mt-2 flex gap-2">
          {[60, 90, 120].map((m) => (
            <label key={m} className="flex-1 cursor-pointer">
              <input type="radio" name="duration_min" value={m} defaultChecked={m === 60} className="peer sr-only" />
              <span className="block rounded-xl border border-foreground/15 bg-white py-2 text-center text-sm font-semibold peer-checked:border-sport peer-checked:bg-sport-soft peer-checked:text-sport-dark">
                {m === 60 ? "1h" : m === 90 ? "1h30" : "2h"}
              </span>
            </label>
          ))}
        </div>
      </Field>

      {/* Niveau */}
      <Field label="Niveau attendu" error={fe.level}>
        <LevelRow label="De" value={levelMin} onChange={(v) => { setLevelMin(v); if (v > levelMax) setLevelMax(v); }} />
        <LevelRow label="À" value={levelMax} onChange={(v) => { setLevelMax(v); if (v < levelMin) setLevelMin(v); }} />
        <p className="mt-2 text-sm text-foreground/70">
          {levelMin === levelMax
            ? `Niveau ${levelMin} (${LEVELS[levelMin - 1].label})`
            : `De « ${LEVELS[levelMin - 1].label} » à « ${LEVELS[levelMax - 1].label} »`}
        </p>
        <input type="hidden" name="level_min" value={levelMin} />
        <input type="hidden" name="level_max" value={levelMax} />
      </Field>

      {/* Prix */}
      <Field label="Prix par joueur (payé sur place)" error={fe.price}>
        <div className="relative">
          <input
            name="price"
            inputMode="decimal"
            placeholder="ex. 7"
            className={`${inputClass} pr-10`}
            aria-label="Prix par joueur en euros"
          />
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-foreground/60">€</span>
        </div>
        <p className="mt-1 text-xs text-foreground/60">Indicatif. Laisse vide si tu ne sais pas encore.</p>
      </Field>

      {/* Petit mot */}
      <Field label="Un petit mot ?" error={fe.note}>
        <textarea
          name="note"
          rows={3}
          maxLength={280}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Ambiance détente, on tourne aux buts. Ramène un maillot blanc 😉"
          className={`${inputClass} resize-none`}
        />
        <p className="mt-1 text-right text-xs text-foreground/50">{note.length}/280</p>
      </Field>

      {/* WhatsApp */}
      <Field label="Lien de ton groupe WhatsApp (optionnel)" error={fe.whatsapp_url}>
        <input
          name="whatsapp_url"
          type="url"
          inputMode="url"
          placeholder="https://chat.whatsapp.com/…"
          className={inputClass}
        />
        <p className="mt-1 text-xs text-foreground/60">Visible uniquement par les joueurs connectés.</p>
      </Field>

      {state.error && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending || centers.length === 0}
        className="sticky bottom-[max(1rem,env(safe-area-inset-bottom))] w-full rounded-2xl bg-sport px-4 py-4 text-lg font-bold text-white shadow-lg active:scale-[0.99] disabled:opacity-60"
      >
        {pending ? "Publication…" : `Trouver ${spots} joueur${spots > 1 ? "s" : ""} 📣`}
      </button>
    </form>
  );
}

const inputClass =
  "w-full rounded-2xl border border-foreground/15 bg-white px-4 py-3.5 text-base outline-none focus:border-sport focus:ring-2 focus:ring-sport/30";

function StepButton({
  children,
  onClick,
  disabled,
  label,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="grid h-14 w-14 place-items-center rounded-xl bg-sport-soft text-3xl font-black text-sport-dark disabled:opacity-30"
    >
      {children}
    </button>
  );
}

function LevelRow({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className="mb-2 flex items-center gap-2">
      <span className="w-6 text-sm font-semibold text-foreground/60">{label}</span>
      <div className="grid flex-1 grid-cols-5 gap-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            aria-pressed={value === n}
            className={`rounded-xl border py-2.5 font-black ${
              value === n ? "border-sport bg-sport text-white" : "border-foreground/15 bg-white"
            }`}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2 font-bold">{label}</legend>
      {children}
      {error && <p className="mt-1 text-sm text-red-700">{error}</p>}
    </fieldset>
  );
}
