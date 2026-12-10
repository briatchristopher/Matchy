import Link from "next/link";
import { Logo } from "@/components/Logo";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Connexion — Matchy" };

export default async function LoginPage({ searchParams }: PageProps<"/connexion">) {
  const { erreur } = await searchParams;

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-6 pb-8 pt-[max(2.5rem,env(safe-area-inset-top))]">
      <div className="flex justify-center">
        <Link href="/" aria-label="Accueil">
          <Logo />
        </Link>
      </div>

      <div className="mt-10 space-y-2">
        <h1 className="text-3xl font-black leading-tight">Prêt à rentrer sur le terrain ?</h1>
        <p className="text-foreground/70">Connecte-toi en deux secondes, on s&apos;occupe du reste.</p>
      </div>

      {erreur && (
        <p role="alert" className="mt-6 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          Le lien de connexion n&apos;a pas fonctionné (expiré ou ouvert sur un autre appareil).
          Réessaie ci-dessous.
        </p>
      )}

      <LoginForm />

      <p className="mt-auto pt-10 text-center text-xs leading-relaxed text-foreground/60">
        Matchy est réservé aux personnes majeures. En continuant, tu acceptes notre{" "}
        <Link href="/confidentialite" className="underline">
          politique de confidentialité
        </Link>
        .
      </p>
    </main>
  );
}
