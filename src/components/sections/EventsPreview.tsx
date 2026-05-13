import { Container } from "@/components/layout/Container";
import { events } from "@/data/home";
import { SectionHeader } from "./SectionHeader";

export function EventsPreview() {
  return (
    <section id="events" className="bg-warm-white py-24">
      <Container>
        <SectionHeader
          eyebrow="События"
          title="Повестка для производственных компаний"
          description="Регулярные встречи помогают резидентам находить партнеров, заказчиков и практические решения."
        />
        <div className="mt-12 divide-y divide-border-soft border-y border-border-soft">
          {events.map((event) => (
            <article key={event.title} className="grid gap-5 py-7 md:grid-cols-[180px_1fr]">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-red">{event.date}</p>
              <div>
                <h3 className="text-2xl font-semibold text-graphite">{event.title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted-text">{event.description}</p>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
