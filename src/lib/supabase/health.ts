import "server-only";

export type SupabaseStatus = "ok" | "missing-env" | "error";

/** Vérifie que le projet Supabase répond (un seul appel léger, mis en cache 5 min). */
export async function checkSupabase(): Promise<SupabaseStatus> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return "missing-env";
  try {
    const res = await fetch(`${url}/auth/v1/health`, {
      headers: { apikey: key },
      next: { revalidate: 300 },
    });
    return res.ok ? "ok" : "error";
  } catch {
    return "error";
  }
}
