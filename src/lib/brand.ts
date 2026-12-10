/** Couleurs par sport. Seul le foot à 5 est actif en V1. */
export const SPORT_COLORS = {
  foot5: { main: "#16a34a", dark: "#15803d", label: "foot" },
} as const;

export const BRAND = {
  name: "Matchy",
  tagline: "Il en manque deux, t'es chaud ?",
  description:
    "Ton groupe de foot est incomplet ? Matchy trouve les joueurs qui manquent, près du terrain et à ton niveau.",
  themeColor: SPORT_COLORS.foot5.main,
};
