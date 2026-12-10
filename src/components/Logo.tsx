type LogoProps = {
  sport?: string;
  size?: "md" | "lg";
};

/** Logo Matchy : le nom en gros, le sport en petit juste en dessous. */
export function Logo({ sport = "foot", size = "md" }: LogoProps) {
  const big = size === "lg";
  return (
    <div className="inline-flex flex-col items-center leading-none select-none">
      <span
        className={`font-black tracking-tight text-sport ${big ? "text-6xl" : "text-3xl"}`}
      >
        Matchy
      </span>
      <span
        className={`font-semibold uppercase tracking-[0.3em] text-foreground/70 ${big ? "mt-1 text-sm" : "mt-0.5 text-[10px]"}`}
      >
        {sport}
      </span>
    </div>
  );
}
