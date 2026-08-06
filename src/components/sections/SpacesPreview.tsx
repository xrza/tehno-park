import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { spaces } from "@/data/home";
import { SectionHeader } from "./SectionHeader";

export function SpacesPreview() {
  return (
    <section id="spaces" className="bg-white py-24">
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
          {spaces.map((space, index) => (
            <article
              key={space.title}
              className="group overflow-hidden rounded-lg border border-border-soft bg-warm-white transition-all duration-200 hover:-translate-y-1 hover:border-graphite hover:shadow-[0_24px_65px_rgba(23,25,28,0.09)]"
            >
              <div className="relative h-48 bg-[linear-gradient(135deg,#F5F5F3,#DADAD6)]">
                <div className="absolute inset-x-6 bottom-6 top-8 rounded-md border border-white/80 bg-white/38 shadow-inner" />
                <div className="absolute bottom-5 left-5 rounded-full bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.1em] text-brand-red">
                  Лот 0{index + 1}
                </div>
              </div>
              <div className="p-7">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="text-2xl font-semibold text-graphite">{space.title}</h3>
                  <span className="rounded-full border border-brand-red/20 bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-red">
                    {space.status}
                  </span>
                </div>
                <p className="mt-7 text-4xl font-semibold text-deep-black">{space.area}</p>
                <p className="mt-4 text-sm font-semibold uppercase tracking-[0.1em] text-muted-text">{space.purpose}</p>
                <p className="mt-5 text-sm leading-6 text-muted-text">{space.description}</p>
                <a className="mt-8 inline-flex text-sm font-semibold uppercase tracking-[0.1em] text-brand-red" href="#contact">
                  Подробнее
                </a>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
