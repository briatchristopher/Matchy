import Link from "next/link";
import { Logo } from "@/components/Logo";

export const metadata = { title: "Confidentialité — Matchy" };

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-md px-6 pb-12 pt-[max(2rem,env(safe-area-inset-top))]">
      <div className="flex justify-center">
        <Link href="/" aria-label="Accueil">
          <Logo />
        </Link>
      </div>
      <h1 className="mt-8 text-2xl font-bold">Confidentialité et données personnelles</h1>

      <div className="mt-6 space-y-6 text-sm leading-relaxed text-foreground/80">
        <section>
          <h2 className="mb-1 font-semibold text-foreground">Données collectées</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>Adresse email, utilisée uniquement pour la connexion. Elle n&apos;est jamais affichée aux autres utilisateurs.</li>
            <li>Prénom, photo (facultative), poste préféré, niveau déclaré.</li>
            <li>Commune de résidence et rayon de recherche. Aucune géolocalisation n&apos;est effectuée.</li>
            <li>Date à laquelle vous avez certifié être majeur.</li>
          </ul>
          <p className="mt-2">
            Matchy ne collecte ni adresse postale ni numéro de téléphone.
          </p>
        </section>

        <section>
          <h2 className="mb-1 font-semibold text-foreground">Finalité</h2>
          <p>
            Ces données servent uniquement à mettre en relation des joueurs pour organiser des
            matchs. Elles ne sont ni vendues, ni cédées, ni utilisées à des fins publicitaires.
          </p>
        </section>

        <section>
          <h2 className="mb-1 font-semibold text-foreground">Visibilité</h2>
          <p>
            Les autres utilisateurs connectés peuvent voir votre prénom, votre photo, votre poste,
            votre niveau et votre commune.
          </p>
        </section>

        <section>
          <h2 className="mb-1 font-semibold text-foreground">Hébergement</h2>
          <p>
            Les données sont hébergées par Supabase (base de données, région Union européenne) et
            l&apos;application par Vercel.
          </p>
        </section>

        <section>
          <h2 className="mb-1 font-semibold text-foreground">Vos droits</h2>
          <p>
            Vous pouvez modifier vos informations à tout moment depuis « Mon compte », et supprimer
            votre compte ainsi que l&apos;ensemble de vos données depuis cette même page. La
            suppression est immédiate et définitive.
          </p>
        </section>

        <section>
          <h2 className="mb-1 font-semibold text-foreground">Âge minimum</h2>
          <p>Matchy est réservé aux personnes âgées de 18 ans ou plus.</p>
        </section>
      </div>
    </main>
  );
}
