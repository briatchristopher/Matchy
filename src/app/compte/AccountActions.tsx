"use client";

import { useState, useTransition } from "react";
import { deleteAccount, signOut } from "@/app/actions/profile";

export function AccountActions() {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <section className="mt-12 space-y-4 border-t border-foreground/10 pt-8">
      <button
        type="button"
        onClick={() => startTransition(() => signOut())}
        disabled={pending}
        className="w-full rounded-2xl border border-foreground/15 bg-white px-4 py-3.5 font-semibold"
      >
        Se déconnecter
      </button>

      {!confirming ? (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="w-full px-4 py-2 text-sm text-red-700 underline"
        >
          Supprimer mon compte
        </button>
      ) : (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          <p className="font-semibold">Supprimer définitivement ton compte ?</p>
          <p className="mt-1">
            Ton profil, ta photo et toutes les données associées à ton compte seront effacés.
            Cette action est irréversible.
          </p>
          {error && <p className="mt-2 font-semibold">{error}</p>}
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => setConfirming(false)}
              disabled={pending}
              className="flex-1 rounded-xl border border-red-200 bg-white px-3 py-2.5 font-semibold"
            >
              Annuler
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  const res = await deleteAccount();
                  if (res?.error) setError(res.error);
                })
              }
              className="flex-1 rounded-xl bg-red-700 px-3 py-2.5 font-semibold text-white disabled:opacity-60"
            >
              {pending ? "Suppression…" : "Oui, supprimer"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
