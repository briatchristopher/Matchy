import { redirect } from "next/navigation";
import { Logo } from "@/components/Logo";
import { ProfileForm } from "@/components/ProfileForm";
import { getCities, getProfile, getUser } from "@/lib/auth";

export const metadata = { title: "Bienvenue — Matchy" };

export default async function WelcomePage() {
  const user = await getUser();
  if (!user) redirect("/connexion");
  if (await getProfile()) redirect("/");
  const cities = await getCities();

  return (
    <main className="mx-auto w-full max-w-md px-6 pb-10 pt-[max(2rem,env(safe-area-inset-top))]">
      <div className="flex justify-center">
        <Logo />
      </div>
      <div className="mb-8 mt-8 space-y-1">
        <h1 className="text-3xl font-black">Bienvenue dans l&apos;équipe 🙌</h1>
        <p className="text-foreground/70">
          30 secondes pour te présenter, et on te trouve des matchs à ton niveau.
        </p>
      </div>
      <ProfileForm mode="create" userId={user.id} cities={cities} />
    </main>
  );
}
