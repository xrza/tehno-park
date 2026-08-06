import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { SectionHeader } from "./SectionHeader";

const specs = [
  { label: "Вместимость", value: "до 180 гостей" },
  { label: "Форматы", value: "конференции, сессии, переговоры" },
  { label: "Оборудование", value: "звук, экран, сцена, Wi-Fi" },
];

export function CongressHallPreview() {
  return (
    <section className="bg-graphite py-24 text-warm-white">
      <Container className="grid gap-12 lg:grid-cols-[1fr_0.95fr] lg:items-center">
        <div>
          <SectionHeader
            light
            eyebrow="Конгресс-холл"
            title="Конгресс-холл для деловых мероприятий"
            description="Презентации, отраслевые сессии, переговоры и мероприятия для резидентов проходят рядом с производственной инфраструктурой."
          />
          <Button className="mt-10" href="#contact">
            Забронировать
          </Button>
        </div>

        <div className="overflow-hidden rounded-lg border border-warm-white/15 bg-deep-black">
          <div className="min-h-[260px] bg-[linear-gradient(135deg,rgba(186,0,19,0.55),transparent_40%),linear-gradient(90deg,rgba(245,245,243,0.08)_1px,transparent_1px),linear-gradient(0deg,rgba(245,245,243,0.08)_1px,transparent_1px)] bg-[size:auto,46px_46px,46px_46px] p-6" />
          <div className="grid gap-px bg-warm-white/12">
            {specs.map((item) => (
              <div key={item.label} className="grid gap-2 bg-deep-black p-5 sm:grid-cols-[150px_1fr]">
                <p className="text-xs uppercase tracking-[0.14em] text-brand-gray">{item.label}</p>
                <p className="text-lg font-semibold">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
