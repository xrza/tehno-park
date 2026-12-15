import type { ReactNode } from "react";

import { Container } from "@/components/layout/Container";
import { legal } from "@/data/site";
import { PageHero } from "./PageHero";

/** Каркас юридической страницы: шапка и читаемая колонка текста. */
export function LegalPage({ title, crumb, children }: { title: string; crumb: string; children: ReactNode }) {
  return (
    <>
      <PageHero eyebrow="Документы" title={title} description={`Редакция от ${legal.updated}`} crumbs={[{ label: crumb }]} />
      <section className="py-12 md:py-20">
        <Container className="max-w-3xl">
          <div className="grid gap-5 leading-relaxed text-foreground/85 [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-foreground [&_li]:ml-5 [&_li]:list-disc [&_ul]:grid [&_ul]:gap-2">
            {children}
          </div>
        </Container>
      </section>
    </>
  );
}
