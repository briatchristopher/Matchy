"use client";

import { useState, useTransition } from "react";
import { cancelListing } from "@/app/actions/listings";

export function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.href.split("?")[0];
    if (navigator.share) {
      try {
        await navigator.share({ title: "Matchy", text: `${title} ⚽`, url });
      } catch {
        // partage annulé
      }
      return;
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      type="button"
      onClick={share}
      className="w-full rounded-2xl border border-foreground/15 bg-white px-4 py-3.5 font-semibold"
    >
      {copied ? "Lien copié ✓" : "Partager l'annonce"}
    </button>
  );
}

export function ListingOwnerActions({ listingId }: { listingId: string }) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="w-full px-4 py-2 text-sm text-red-700 underline"
      >
        Annuler le match
      </button>
    );
  }

  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
      <p className="font-semibold">Annuler ce match ?</p>
      <p className="mt-1">L&apos;annonce ne sera plus proposée aux autres joueurs.</p>
      {error && <p className="mt-2 font-semibold">{error}</p>}
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          disabled={pending}
          onClick={() => setConfirming(false)}
          className="flex-1 rounded-xl border border-red-200 bg-white px-3 py-2.5 font-semibold"
        >
          Non
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              const res = await cancelListing(listingId);
              if (res.error) setError(res.error);
              else setConfirming(false);
            })
          }
          className="flex-1 rounded-xl bg-red-700 px-3 py-2.5 font-semibold text-white disabled:opacity-60"
        >
          {pending ? "…" : "Oui, annuler"}
        </button>
      </div>
    </div>
  );
}
