import { Container } from "@/components/layout/Container";
import { SectionHeader } from "./SectionHeader";

const steps = [
  "Консультация и анализ потребностей",
  "Подбор пространства",
  "Осмотр площадки",
  "Подготовка документов",
  "Сопровождение запуска",
];

export function WorkProcess() {
  return (
    <section className="bg-warm-white py-24">
      <Container className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
        <div className="relative min-h-[520px] overflow-hidden rounded-lg bg-graphite p-6 text-white">
          <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(186,0,19,0.75),transparent_42%),linear-gradient(90deg,rgba(245,245,243,0.08)_1px,transparent_1px),linear-gradient(0deg,rgba(245,245,243,0.08)_1px,transparent_1px)] bg-[size:auto,48px_48px,48px_48px]" />
          <div className="relative flex h-full min-h-[472px] flex-col justify-between rounded-md border border-white/14 bg-deep-black/50 p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/55">Маршрут резидента</p>
            <div>
              <p className="text-6xl font-semibold leading-none">5</p>
              <p className="mt-4 max-w-sm text-lg leading-7 text-white/72">шагов от первичного запроса до запуска команды на площадке</p>
            </div>
          </div>
        </div>

        <div>
          <SectionHeader
            eyebrow="Как мы работаем"
            title="Проводим компанию от задачи до рабочего пространства"
            description="Команда УК помогает сформулировать требования, оценить варианты и пройти организационные этапы без лишней неопределенности."
          />
          <div className="mt-10 grid gap-3">
            {steps.map((step, index) => (
              <div key={step} className="grid grid-cols-[48px_1fr] items-center gap-4 rounded-lg border border-border-soft bg-white p-4 transition-colors hover:border-brand-red">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-warm-white text-sm font-semibold text-brand-red">
                  {index + 1}
                </span>
                <p className="text-lg font-semibold text-graphite">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
