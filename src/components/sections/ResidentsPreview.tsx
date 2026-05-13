import { Container } from "@/components/layout/Container";
import { residents } from "@/data/home";
import { SectionHeader } from "./SectionHeader";

export function ResidentsPreview() {
  return (
    <section id="residents" className="bg-surface py-24">
      <Container>
        <SectionHeader
          eyebrow="Резиденты"
          title="Компании, которым нужна деловая плотность рядом с производством"
          description="Площадка объединяет инженерные, производственные и сервисные команды, открытые к кооперации."
        />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {residents.map((resident) => (
            <article key={resident.name} className="border border-border-soft p-7">
              <div className="h-1 w-14 bg-brand-red" />
              <h3 className="mt-8 text-2xl font-semibold text-graphite">{resident.name}</h3>
              <p className="mt-3 text-sm leading-6 text-muted-text">{resident.field}</p>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
