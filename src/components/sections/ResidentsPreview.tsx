import { Container } from "@/components/layout/Container";
import { residents } from "@/data/home";
import { SectionHeader } from "./SectionHeader";

export function ResidentsPreview() {
  return (
    <section id="residents" className="bg-white py-24">
      <Container>
        <SectionHeader
          eyebrow="Резиденты"
          title="Компании, которым нужна деловая плотность рядом с производством"
          description="Площадка объединяет инженерные, производственные и сервисные команды, открытые к кооперации."
        />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {residents.map((resident) => (
            <article key={resident.name} className="rounded-lg border border-border-soft bg-warm-white p-7 transition-all hover:-translate-y-1 hover:bg-white hover:shadow-[0_24px_60px_rgba(23,25,28,0.07)]">
              <div className="flex items-center justify-between gap-4">
                <span className="h-1 w-14 rounded-full bg-brand-red" />
                <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.1em] text-muted-text">
                  {resident.tag}
                </span>
              </div>
              <h3 className="mt-8 text-2xl font-semibold text-graphite">{resident.name}</h3>
              <p className="mt-3 text-sm font-semibold uppercase tracking-[0.1em] text-brand-red">{resident.field}</p>
              <p className="mt-5 text-sm leading-6 text-muted-text">{resident.description}</p>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
