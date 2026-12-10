import Link from "next/link";
import Image from "next/image";
import { Logo } from "@/components/Logo";
import { avatarUrl } from "@/lib/avatar";

/** En-tête des pages connectées : logo à gauche, avatar (lien vers "Mon compte") à droite. */
export function AppHeader({ firstName, avatarPath }: { firstName: string; avatarPath: string | null }) {
  const url = avatarUrl(avatarPath);
  return (
    <header className="sticky top-0 z-10 border-b border-foreground/10 bg-background/90 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="mx-auto flex max-w-md items-center justify-between px-5 py-3">
        <Link href="/" aria-label="Accueil">
          <Logo />
        </Link>
        <Link
          href="/compte"
          aria-label="Mon compte"
          className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-full bg-sport-soft font-bold text-sport-dark ring-2 ring-sport/30"
        >
          {url ? (
            <Image src={url} alt="" fill sizes="40px" className="object-cover" unoptimized />
          ) : (
            firstName.charAt(0).toUpperCase()
          )}
        </Link>
      </div>
    </header>
  );
}
