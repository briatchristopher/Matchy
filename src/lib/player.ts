/** Libellés partagés : postes et niveaux (foot). */

export const POSITIONS = [
  { id: "gardien", label: "Gardien", emoji: "🧤" },
  { id: "defenseur", label: "Défenseur", emoji: "🛡️" },
  { id: "milieu", label: "Milieu", emoji: "🎯" },
  { id: "attaquant", label: "Attaquant", emoji: "⚡" },
  { id: "peu_importe", label: "Peu importe", emoji: "🤷" },
] as const;

export type PositionId = (typeof POSITIONS)[number]["id"];

export const LEVELS = [
  { value: 1, label: "Je découvre", hint: "Je touche le ballon de temps en temps" },
  { value: 2, label: "Du dimanche", hint: "Je joue pour le plaisir" },
  { value: 3, label: "Régulier", hint: "Je joue souvent, je tiens le rythme" },
  { value: 4, label: "Solide", hint: "Club ou très bon niveau loisir" },
  { value: 5, label: "Crack", hint: "Ancien de club, je fais la diff'" },
] as const;

export const RADIUS_OPTIONS = [5, 10, 15, 20, 30, 50] as const;
export const DEFAULT_RADIUS_KM = 10;
export const DEFAULT_SPORT_ID = "foot5";

export function positionLabel(id: string | null | undefined) {
  return POSITIONS.find((p) => p.id === id)?.label ?? "Peu importe";
}

export function levelLabel(value: number | null | undefined) {
  return LEVELS.find((l) => l.value === value)?.label ?? "?";
}
