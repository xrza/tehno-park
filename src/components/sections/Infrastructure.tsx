import { Container } from "@/components/layout/Container";
import { infrastructure } from "@/data/home";
import { SectionHeader } from "./SectionHeader";

export function Infrastructure() {
  return (
    <section id="infrastructure" className="bg-warm-white py-24">
      <Container>
        <SectionHeader
          eyebrow="Инфраструктура"
          title="Каталог возможностей площадки"
          description="Производство, офисы, складская логистика, инженерные подключения и эксплуатационные сервисы работают как единый промышленный контур."
        />
        <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {infrastructure.map((item, index) => (
            <article
              key={item.title}
              className="group overflow-hidden rounded-lg border border-border-soft bg-white transition-all duration-200 hover:-translate-y-1 hover:border-brand-red hover:shadow-[0_24px_65px_rgba(23,25,28,0.08)]"
            >
              <div className="relative h-36 bg-[linear-gradient(135deg,#2C2F33,#17191C)]">
                <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(245,245,243,0.12)_1px,transparent_1px),linear-gradient(0deg,rgba(245,245,243,0.1)_1px,transparent_1px)] bg-[size:34px_34px]" />
                <div className="absolute bottom-5 left-5 rounded-full bg-brand-red px-3 py-1 text-xs font-semibold text-white">
                  0{index + 1}
                </div>
              </div>
              <div className="p-7">
                <h3 className="text-2xl font-semibold leading-tight text-graphite">{item.title}</h3>
                <p className="mt-4 text-sm leading-6 text-muted-text">{item.text}</p>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
