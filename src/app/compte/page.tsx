import Link from "next/link";
import { AppHeader } from "@/components/AppHeader";
import { ProfileForm } from "@/components/ProfileForm";
import { getCities, requireProfile } from "@/lib/auth";
import { AccountActions } from "./AccountActions";

export const metadata = { title: "Mon compte — Matchy" };

export default async function AccountPage() {
  const profile = await requireProfile();
  const cities = await getCities();

  return (
    <>
      <AppHeader firstName={profile.first_name} avatarPath={profile.avatar_path} />
      <main className="mx-auto w-full max-w-md px-6 pb-12 pt-6">
        <h1 className="mb-6 text-2xl font-black">Mon profil</h1>
        <ProfileForm
          mode="edit"
          userId={profile.id}
          cities={cities}
          initial={{
            first_name: profile.first_name,
            avatar_path: profile.avatar_path,
            city_id: profile.city_id,
            radius_km: profile.radius_km,
            level: profile.sport?.level ?? null,
            position: profile.sport?.position ?? null,
          }}
        />

        <AccountActions />

        <p className="mt-8 text-center text-xs text-foreground/60">
          <Link href="/confidentialite" className="underline">
            Confidentialité et données personnelles
          </Link>
        </p>
      </main>
    </>
  );
}
