import Link from "next/link";
import { redirect } from "next/navigation";
import { AppHeader } from "@/components/AppHeader";
import { Logo } from "@/components/Logo";
import { BRAND } from "@/lib/brand";
import { getProfile, getUser } from "@/lib/auth";
import { levelLabel, positionLabel } from "@/lib/player";

export default async function Home({ searchParams }: PageProps<"/">) {
  const user = await getUser();

  if (user) {
    const profile = await getProfile();
    if (!profile) redirect("/bienvenue");

    return (
      <>
        <AppHeader firstName={profile.first_name} avatarPath={profile.avatar_path} />
        <main className="mx-auto w-full max-w-md flex-1 px-6 pb-10 pt-8">
          <h1 className="text-3xl font-black">Salut {profile.first_name} 👋</h1>
          <p className="mt-1 text-foreground/70">
            {positionLabel(profile.sport?.position)} · niveau {profile.sport?.level} (
            {levelLabel(profile.sport?.level)}) · {profile.city?.name}, {profile.radius_km} km
          </p>

          <div className="mt-8 rounded-2xl bg-sport-soft p-5 text-sport-dark">
            <p className="font-bold">⚽ Les annonces arrivent bientôt</p>
            <p className="mt-1 text-sm">
              Bientôt ici : les matchs où il manque du monde près de chez toi. Reste dans le coin !
            </p>
          </div>
        </main>
      </>
    );
  }

  const { compte } = await searchParams;

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-between px-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(3rem,env(safe-area-inset-top))]">
      <div className="flex w-full flex-col items-center gap-10 text-center">
        <Logo size="lg" />

        {compte === "supprime" && (
          <p role="status" className="w-full rounded-xl bg-foreground/5 p-3 text-sm">
            Votre compte et vos données ont bien été supprimés.
          </p>
        )}

        <div className="space-y-3">
          <p className="text-2xl font-bold">{BRAND.tagline}</p>
          <p className="text-foreground/70">
            Ton groupe est incomplet ? Matchy trouve les joueurs qui manquent, près du terrain et
            à ton niveau.
          </p>
        </div>
      </div>

      <div className="mt-10 w-full space-y-3">
        <Link
          href="/connexion"
          className="block w-full rounded-2xl bg-sport px-4 py-4 text-center text-lg font-bold text-white shadow-sm active:scale-[0.99]"
        >
          Je veux jouer
        </Link>
        <p className="text-center text-xs text-foreground/50">Gratuit · Angers et alentours</p>
      </div>
    </main>
  );
}
