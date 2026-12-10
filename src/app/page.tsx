import { Logo } from "@/components/Logo";
import { BRAND } from "@/lib/brand";
import { checkSupabase } from "@/lib/supabase/health";

export default async function Home() {
  const supabase = await checkSupabase();

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-between px-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(3rem,env(safe-area-inset-top))]">
      <div className="flex flex-col items-center gap-10 text-center">
        <Logo size="lg" />

        <div className="space-y-3">
          <p className="text-2xl font-bold">{BRAND.tagline}</p>
          <p className="text-foreground/70">
            Ton groupe est incomplet ? Matchy trouve les joueurs qui manquent,
            près du terrain et à ton niveau.
          </p>
        </div>

        <div className="w-full rounded-2xl bg-sport-soft p-4 text-sm text-sport-dark">
          ⚽ Les vestiaires sont en travaux. Coup d&apos;envoi très bientôt à
          Angers !
        </div>
      </div>

      <p className="mt-10 text-xs text-foreground/50">
        {supabase === "ok" && "Base de données : connectée ✓"}
        {supabase === "missing-env" && "Base de données : pas encore configurée"}
        {supabase === "error" && "Base de données : injoignable ✗"}
      </p>
    </main>
  );
}
