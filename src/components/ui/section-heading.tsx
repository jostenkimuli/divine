type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  light?: boolean;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  light = false,
}: SectionHeadingProps) {
  const alignment = align === "center" ? "mx-auto text-center" : "";
  const descriptionAlignment = align === "center" ? "mx-auto" : "";

  return (
    <div className={`max-w-2xl ${alignment}`}>
      <div
        className={`mb-4 flex items-center gap-3 ${align === "center" ? "justify-center" : ""}`}
      >
        <span className="h-px w-8 bg-gold" aria-hidden="true" />
        <span
          className={`text-xs font-bold uppercase tracking-[0.18em] ${light ? "text-gold-light" : "text-burgundy"}`}
        >
          {eyebrow}
        </span>
      </div>
      <h2
        className={`font-display text-3xl leading-[1.12] font-semibold tracking-[-0.025em] text-balance sm:text-4xl lg:text-[2.75rem] ${light ? "text-white" : "text-navy"}`}
      >
        {title}
      </h2>
      {description ? (
        <p
          className={`mt-5 max-w-[62ch] text-base leading-7 text-pretty sm:text-lg sm:leading-8 ${descriptionAlignment} ${light ? "text-white/72" : "text-muted"}`}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
