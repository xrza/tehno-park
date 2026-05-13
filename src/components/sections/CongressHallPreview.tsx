import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { SectionHeader } from "./SectionHeader";

export function CongressHallPreview() {
  return (
    <section className="bg-graphite py-24 text-warm-white">
      <Container className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <SectionHeader
          light
          eyebrow="Конгресс-холл"
          title="Деловые события внутри промышленной площадки"
          description="Презентации, отраслевые сессии, переговоры и мероприятия для резидентов проходят рядом с производственной инфраструктурой."
        />
        <div className="border border-warm-white/15 p-8">
          <div className="grid gap-px overflow-hidden bg-warm-white/15 sm:grid-cols-3">
            {["до 180 гостей", "переговорные", "техническое оснащение"].map((item) => (
              <div key={item} className="bg-graphite p-6 text-sm font-semibold uppercase tracking-[0.12em]">
                {item}
              </div>
            ))}
          </div>
          <Button className="mt-8" href="#contact">
            Обсудить событие
          </Button>
        </div>
      </Container>
    </section>
  );
}
