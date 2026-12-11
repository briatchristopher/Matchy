import Link from "next/link";
import { notFound } from "next/navigation";
import { AppHeader } from "@/components/AppHeader";
import { Avatar } from "@/components/Avatar";
import { requireProfile } from "@/lib/auth";
import { getListing } from "@/lib/listings";
import { formatMatchDate, formatPrice, isInPast } from "@/lib/datetime";
import { levelLabel } from "@/lib/player";
import { ListingOwnerActions, ShareButton } from "./ListingActions";

export const metadata = { title: "Annonce — Matchy" };

export default async function ListingPage({ params, searchParams }: PageProps<"/annonces/[id]">) {
  const profile = await requireProfile();
  const { id } = await params;
  const { publiee } = await searchParams;
  const listing = await getListing(id);
  if (!listing || !listing.center) notFound();

  const isOrganizer = listing.organizer_id === profile.id;
  const price = formatPrice(listing.price_cents);
  const duration =
    listing.duration_min === 60 ? "1h" : listing.duration_min === 90 ? "1h30" : `${listing.duration_min / 60}h`;
  const isPast = isInPast(listing.starts_at);
  const { lat, lng } = listing.center;

  return (
    <>
      <AppHeader firstName={profile.first_name} avatarPath={profile.avatar_path} />
      <main className="mx-auto w-full max-w-md px-6 pb-12 pt-6">
        <Link href="/" className="text-sm text-foreground/60">
          ← Retour
        </Link>

        {publiee && isOrganizer && (
          <div className="mt-4 rounded-2xl bg-sport p-4 text-white">
            <p className="text-lg font-black">C&apos;est en ligne ! 🎉</p>
            <p className="text-sm text-white/90">
              Partage l&apos;annonce dans tes groupes pour aller encore plus vite.
            </p>
          </div>
        )}

        {listing.status === "cancelled" && (
          <p className="mt-4 rounded-2xl bg-red-50 p-4 font-semibold text-red-700">Ce match est annulé.</p>
        )}
        {listing.status === "full" && (
          <p className="mt-4 rounded-2xl bg-sport-soft p-4 font-semibold text-sport-dark">
            L&apos;équipe est au complet ✅
          </p>
        )}

        <section className="mt-5">
          <p className="font-semibold text-sport-dark">{formatMatchDate(listing.starts_at)} · {duration}</p>
          <h1 className="mt-1 text-4xl font-black leading-tight">
            {listing.status === "open" ? (
              <>
                Il en manque {listing.spots_needed},<br />
                t&apos;es chaud ?
              </>
            ) : (
              listing.center.name
            )}
          </h1>
        </section>

        <dl className="mt-6 divide-y divide-foreground/10 rounded-2xl border border-foreground/10 bg-white">
          <Row label="Terrain">
            <span className="font-semibold">{listing.center.name}</span>
            <span className="block text-sm text-foreground/60">{listing.center.address}</span>
            <a
              href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=17/${lat}/${lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-block text-sm font-semibold text-sport-dark underline"
            >
              Voir sur la carte
            </a>
          </Row>
          <Row label="Niveau">
            {listing.level_min === listing.level_max
              ? `${listing.level_min} · ${levelLabel(listing.level_min)}`
              : `${listing.level_min} à ${listing.level_max} · ${levelLabel(listing.level_min)} → ${levelLabel(listing.level_max)}`}
          </Row>
          <Row label="Prix">{price ?? "À voir sur place"}</Row>
          <Row label="Organisé par">
            <span className="flex items-center gap-2">
              <Avatar firstName={listing.organizer?.first_name ?? "?"} path={listing.organizer?.avatar_path ?? null} size={32} />
              <span className="font-semibold">{listing.organizer?.first_name ?? "Joueur supprimé"}</span>
              {isOrganizer && <span className="text-sm text-foreground/60">(toi)</span>}
            </span>
          </Row>
        </dl>

        {listing.note && (
          <blockquote className="mt-4 rounded-2xl bg-sport-soft/60 p-4 text-sm italic">
            « {listing.note} »
          </blockquote>
        )}

        <div className="mt-6 space-y-3">
          {!isOrganizer && listing.status === "open" && !isPast && (
            <button
              type="button"
              disabled
              className="w-full rounded-2xl bg-sport px-4 py-4 text-lg font-bold text-white opacity-60"
            >
              Je suis chaud ! (bientôt)
            </button>
          )}
          {listing.whatsapp_url && (
            <a
              href={listing.whatsapp_url}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full rounded-2xl border-2 border-[#25D366] px-4 py-3.5 text-center font-bold text-[#128C7E]"
            >
              Rejoindre le groupe WhatsApp
            </a>
          )}
          <ShareButton title={`Il en manque ${listing.spots_needed} — ${formatMatchDate(listing.starts_at)}`} />
          {isOrganizer && !isPast && (listing.status === "open" || listing.status === "full") && (
            <ListingOwnerActions listingId={listing.id} />
          )}
        </div>
      </main>
    </>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr] gap-3 px-4 py-3">
      <dt className="text-sm text-foreground/60">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
