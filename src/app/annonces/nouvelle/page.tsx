import Link from "next/link";
import { AppHeader } from "@/components/AppHeader";
import { requireProfile } from "@/lib/auth";
import { getActiveCenters } from "@/lib/listings";
import { parisDateString } from "@/lib/datetime";
import { ListingForm } from "./ListingForm";

export const metadata = { title: "Nouvelle annonce — Matchy" };

export default async function NewListingPage() {
  const profile = await requireProfile();
  const centers = await getActiveCenters();

  return (
    <>
      <AppHeader firstName={profile.first_name} avatarPath={profile.avatar_path} />
      <main className="mx-auto w-full max-w-md px-6 pb-10 pt-6">
        <Link href="/" className="text-sm text-foreground/60">
          ← Retour
        </Link>
        <h1 className="mb-1 mt-3 text-3xl font-black leading-tight">Il vous en manque ? 📣</h1>
        <p className="mb-8 text-foreground/70">
          Publie ton annonce et trouve des joueurs du coin à ton niveau.
        </p>
        <ListingForm
          centers={centers.map(({ id, name, address }) => ({ id, name, address }))}
          today={parisDateString(0)}
          tomorrow={parisDateString(1)}
          defaultLevel={profile.sport?.level ?? 3}
        />
      </main>
    </>
  );
}
