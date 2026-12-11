import Link from "next/link";
import type { Listing } from "@/lib/listings";
import { formatMatchDate, formatPrice } from "@/lib/datetime";

const STATUS_BADGE: Record<Listing["status"], { label: string; className: string } | null> = {
  open: null,
  full: { label: "Complet ✅", className: "bg-sport-soft text-sport-dark" },
  cancelled: { label: "Annulé", className: "bg-red-50 text-red-700" },
  completed: { label: "Terminé", className: "bg-foreground/5 text-foreground/60" },
};

/** Carte compacte d'une annonce (accueil, listes). */
export function ListingCard({ listing }: { listing: Listing }) {
  const badge = STATUS_BADGE[listing.status];
  const price = formatPrice(listing.price_cents);
  return (
    <Link
      href={`/annonces/${listing.id}`}
      className="block rounded-2xl border border-foreground/10 bg-white p-4 shadow-sm active:scale-[0.99]"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-sport-dark">{formatMatchDate(listing.starts_at)}</p>
          <p className="mt-0.5 text-lg font-black leading-tight">
            {listing.status === "open"
              ? `Il en manque ${listing.spots_needed}`
              : listing.center?.name}
          </p>
          <p className="text-sm text-foreground/70">
            {listing.status === "open" && <>{listing.center?.name} · </>}
            Niv. {listing.level_min === listing.level_max ? listing.level_min : `${listing.level_min}–${listing.level_max}`}
            {price && <> · {price}</>}
          </p>
        </div>
        {badge && (
          <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${badge.className}`}>
            {badge.label}
          </span>
        )}
      </div>
    </Link>
  );
}
