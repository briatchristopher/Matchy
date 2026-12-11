import { AppHeader } from "@/components/AppHeader";
import { requireAdmin } from "@/lib/auth";

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const profile = await requireAdmin();
  return (
    <>
      <AppHeader firstName={profile.first_name} avatarPath={profile.avatar_path} />
      <div className="mx-auto w-full max-w-md px-6 pb-12 pt-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-foreground/50">Admin</p>
        {children}
      </div>
    </>
  );
}
