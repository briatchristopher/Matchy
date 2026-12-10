"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Status = "idle" | "loading" | "sent" | "error" | "rate-limited";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [googleLoading, setGoogleLoading] = useState(false);

  const callbackUrl = () => `${window.location.origin}/auth/callback`;

  async function signInWithGoogle() {
    setGoogleLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: callbackUrl() },
    });
    if (error) {
      setGoogleLoading(false);
      setStatus("error");
    }
  }

  async function sendMagicLink(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: callbackUrl(), shouldCreateUser: true },
    });
    if (!error) return setStatus("sent");
    setStatus(error.status === 429 ? "rate-limited" : "error");
  }

  if (status === "sent") {
    return (
      <div className="mt-8 rounded-2xl bg-sport-soft p-5 text-sport-dark">
        <p className="text-lg font-bold">📬 Check tes mails !</p>
        <p className="mt-1 text-sm">
          Un lien de connexion est parti vers <strong>{email}</strong>. Ouvre-le sur{" "}
          <strong>ce même appareil</strong>. Pense à regarder dans les spams.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-3 text-sm font-semibold underline"
        >
          Changer d&apos;adresse
        </button>
      </div>
    );
  }

  return (
    <div className="mt-8 space-y-6">
      <button
        type="button"
        onClick={signInWithGoogle}
        disabled={googleLoading}
        className="flex w-full items-center justify-center gap-3 rounded-2xl bg-sport px-4 py-4 text-lg font-bold text-white shadow-sm active:scale-[0.99] disabled:opacity-60"
      >
        <GoogleIcon />
        {googleLoading ? "Connexion…" : "Continuer avec Google"}
      </button>

      <div className="flex items-center gap-3 text-xs uppercase tracking-wider text-foreground/50">
        <span className="h-px flex-1 bg-foreground/15" />
        ou par email
        <span className="h-px flex-1 bg-foreground/15" />
      </div>

      <form onSubmit={sendMagicLink} className="space-y-3">
        <label htmlFor="email" className="sr-only">
          Adresse email
        </label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          inputMode="email"
          placeholder="ton@email.fr"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-2xl border border-foreground/15 bg-white px-4 py-4 text-base outline-none focus:border-sport focus:ring-2 focus:ring-sport/30"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="w-full rounded-2xl border-2 border-sport px-4 py-3.5 font-bold text-sport-dark active:scale-[0.99] disabled:opacity-60"
        >
          {status === "loading" ? "Envoi…" : "Recevoir un lien magique"}
        </button>
      </form>

      {status === "error" && (
        <p role="alert" className="text-sm text-red-700">
          Oups, ça n&apos;a pas marché. Vérifie l&apos;adresse et réessaie.
        </p>
      )}
      {status === "rate-limited" && (
        <p role="alert" className="text-sm text-red-700">
          Trop de liens envoyés d&apos;un coup. Réessaie dans quelques minutes, ou passe par Google.
        </p>
      )}
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg aria-hidden width="22" height="22" viewBox="0 0 48 48" className="rounded-full bg-white p-0.5">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}
