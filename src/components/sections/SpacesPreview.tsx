import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { spaces } from "@/data/home";
import { SectionHeader } from "./SectionHeader";

export function SpacesPreview() {
  return (
    <section id="spaces" className="bg-warm-white py-24">
      <Container>
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeader
            eyebrow="Помещения"
            title="Площади под реальные производственные задачи"
            description="Модули можно рассматривать как стартовую точку для размещения, расширения или отдельного проектного контура."
          />
          <Button href="#contact" variant="dark">
            Запросить условия
          </Button>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {spaces.map((space) => (
            <article key={space.title} className="border border-border-soft bg-surface p-7">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-red">{space.area}</p>
              <h3 className="mt-5 text-2xl font-semibold text-graphite">{space.title}</h3>
              <p className="mt-4 text-sm leading-6 text-muted-text">{space.description}</p>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
