/** Dates et heures : tout est saisi et affiché à l'heure de Paris, stocké en UTC. */

export const TZ = "Europe/Paris";

/** Décalage (en minutes) de Paris par rapport à UTC à un instant donné. */
function parisOffsetMinutes(at: Date): number {
  const part = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    timeZoneName: "longOffset",
  })
    .formatToParts(at)
    .find((p) => p.type === "timeZoneName")?.value; // ex. "GMT+01:00"
  const m = part?.match(/GMT([+-])(\d{2}):(\d{2})/);
  if (!m) return 0;
  const sign = m[1] === "-" ? -1 : 1;
  return sign * (Number(m[2]) * 60 + Number(m[3]));
}

/** "2026-12-14" + "19:30" (heure de Paris) -> Date (UTC). null si invalide. */
export function parisToDate(date: string, time: string): Date | null {
  const d = date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const t = time.match(/^(\d{2}):(\d{2})$/);
  if (!d || !t) return null;
  const asUtc = Date.UTC(+d[1], +d[2] - 1, +d[3], +t[1], +t[2]);
  // deux passes pour tomber juste autour des changements d'heure
  let result = asUtc - parisOffsetMinutes(new Date(asUtc)) * 60_000;
  result = asUtc - parisOffsetMinutes(new Date(result)) * 60_000;
  const out = new Date(result);
  return Number.isNaN(out.getTime()) ? null : out;
}

/** Date du jour à Paris au format "YYYY-MM-DD" (décalée de `addDays`). */
export function parisDateString(addDays = 0, from = new Date()): string {
  const shifted = new Date(from.getTime() + addDays * 86_400_000);
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(shifted);
}

function parisDayKey(d: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d);
}

/** Heure façon "20h" ou "19h30". */
export function formatHour(d: Date): string {
  const [h, m] = new Intl.DateTimeFormat("fr-FR", {
    timeZone: TZ,
    hour: "2-digit",
    minute: "2-digit",
  })
    .format(d)
    .split(":");
  return `${Number(h)}h${m === "00" ? "" : m}`;
}

/** Libellé de jour décontracté : "Ce soir", "Aujourd'hui", "Demain", "Samedi 14 déc." */
export function formatDay(d: Date, now = new Date()): string {
  const key = parisDayKey(d);
  if (key === parisDayKey(now)) {
    const hour = Number(
      new Intl.DateTimeFormat("fr-FR", { timeZone: TZ, hour: "numeric", hourCycle: "h23" })
        .formatToParts(d)
        .find((p) => p.type === "hour")?.value,
    );
    return hour >= 18 ? "Ce soir" : "Aujourd'hui";
  }
  if (key === parisDateString(1, now)) return "Demain";
  const s = new Intl.DateTimeFormat("fr-FR", {
    timeZone: TZ,
    weekday: "long",
    day: "numeric",
    month: "short",
  }).format(d);
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** "Ce soir · 20h", "Samedi 14 déc. · 18h30" */
export function formatMatchDate(iso: string | Date, now = new Date()): string {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  return `${formatDay(d, now)} · ${formatHour(d)}`;
}

export function formatPrice(cents: number | null): string | null {
  if (cents === null) return null;
  if (cents === 0) return "Gratuit";
  const euros = cents / 100;
  return `${Number.isInteger(euros) ? euros : euros.toFixed(2).replace(".", ",")} €/joueur`;
}

export function isInPast(iso: string): boolean {
  return new Date(iso).getTime() < Date.now();
}
