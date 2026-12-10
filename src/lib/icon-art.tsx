import { SPORT_COLORS } from "@/lib/brand";

/** Dessin de l'icône d'appli : fond vert plein (compatible "maskable"), M blanc. */
export function IconArt({ size }: { size: number }) {
  const c = SPORT_COLORS.foot5;
  return (
    <div
      style={{
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: `linear-gradient(160deg, ${c.main}, ${c.dark})`,
      }}
    >
      <div
        style={{
          fontSize: size * 0.56,
          fontWeight: 900,
          color: "white",
          lineHeight: 1,
          marginTop: -size * 0.04,
        }}
      >
        M
      </div>
    </div>
  );
}
