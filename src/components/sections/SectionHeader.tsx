type SectionHeaderProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  light?: boolean;
};

export function SectionHeader({ eyebrow, title, description, light = false }: SectionHeaderProps) {
  return (
    <div className="max-w-3xl">
      {eyebrow ? (
        <p className={light ? "text-sm font-semibold uppercase tracking-[0.18em] text-brand-gray" : "text-sm font-semibold uppercase tracking-[0.18em] text-brand-red"}>
          {eyebrow}
        </p>
      ) : null}
      <h2 className={light ? "mt-4 text-4xl font-semibold leading-tight text-warm-white md:text-6xl" : "mt-4 text-4xl font-semibold leading-tight text-graphite md:text-6xl"}>
        {title}
      </h2>
      {description ? (
        <p className={light ? "mt-5 text-base leading-7 text-warm-white/70 md:text-lg" : "mt-5 text-base leading-7 text-muted-text md:text-lg"}>
          {description}
        </p>
      ) : null}
    </div>
  );
}
