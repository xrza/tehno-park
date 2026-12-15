import type { ReactNode } from "react";

import { FadeUp } from "@/components/motion/Reveal";
import { cn } from "@/lib/utils";

type SectionHeaderProps = {
  index?: string;
  eyebrow: string;
  title: ReactNode;
  description?: string;
  className?: string;
};

/** Шапка секции: номер + рубрика, крупный заголовок, короткий лид. Акцент в title — через <mark>. */
export function SectionHeader({ index, eyebrow, title, description, className }: SectionHeaderProps) {
  return (
    <FadeUp className={cn("max-w-3xl", className)}>
      <Eyebrow index={index}>{eyebrow}</Eyebrow>
      <h2 className="type-h2 mt-6 text-balance">{title}</h2>
      {description ? <p className="type-lead mt-6 max-w-xl text-pretty text-steel">{description}</p> : null}
    </FadeUp>
  );
}

export function Eyebrow({ index, children }: { index?: string; children: ReactNode }) {
  return (
    <p className="type-eyebrow flex items-center gap-3 text-steel">
      <span className="h-px w-8 bg-brand" aria-hidden="true" />
      {index ? <span className="text-brand">{index}</span> : null}
      <span>{children}</span>
    </p>
  );
}
