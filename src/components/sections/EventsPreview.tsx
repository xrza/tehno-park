import { Container } from "@/components/layout/Container";
import { events } from "@/data/home";
import { SectionHeader } from "./SectionHeader";

export function EventsPreview() {
  return (
    <section id="events" className="bg-warm-white py-24">
      <Container>
        <SectionHeader
          eyebrow="События и новости"
          title="Повестка для производственных компаний"
          description="Регулярные встречи помогают резидентам находить партнеров, заказчиков и практические решения."
        />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {events.map((event) => (
            <article key={event.title} className="flex min-h-[320px] flex-col rounded-lg border border-border-soft bg-white p-7 transition-all hover:-translate-y-1 hover:border-brand-red">
              <div className="flex items-center justify-between gap-4 text-xs font-semibold uppercase tracking-[0.1em]">
                <p className="text-brand-red">{event.date}</p>
                <p className="text-muted-text">{event.category}</p>
              </div>
              <h3 className="mt-10 text-2xl font-semibold leading-tight text-graphite">{event.title}</h3>
              <p className="mt-4 flex-1 text-sm leading-6 text-muted-text">{event.description}</p>
              <a className="mt-8 text-sm font-semibold uppercase tracking-[0.1em] text-brand-red" href="#contact">
                Читать
              </a>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
