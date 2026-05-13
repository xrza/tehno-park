import { Container } from "@/components/layout/Container";
import { infrastructure } from "@/data/home";
import { SectionHeader } from "./SectionHeader";

export function Infrastructure() {
  return (
    <section id="infrastructure" className="bg-graphite py-24 text-warm-white">
      <Container>
        <SectionHeader
          light
          eyebrow="Инфраструктура"
          title="Все ключевые функции площадки собраны в одной управляемой среде"
          description="Производство, офисы, складская логистика, инженерные подключения и деловые мероприятия работают как единый контур."
        />
        <div className="mt-14 grid gap-px overflow-hidden border border-warm-white/15 bg-warm-white/15 md:grid-cols-2 lg:grid-cols-3">
          {infrastructure.map((item, index) => (
            <div key={item} className="bg-graphite p-8">
              <p className="text-sm font-semibold text-brand-gray">0{index + 1}</p>
              <h3 className="mt-8 text-2xl font-semibold">{item}</h3>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
