import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";

export function FinalCta() {
  return (
    <section className="bg-deep-black py-20 text-white">
      <Container>
        <div className="grid gap-10 rounded-lg border border-warm-white/12 bg-graphite p-7 sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-gray">Следующий шаг</p>
            <h2 className="mt-4 max-w-4xl text-4xl font-semibold leading-tight md:text-6xl">
              Обсудим размещение вашей компании в технопарке?
            </h2>
          </div>
          <div className="flex flex-col gap-4 sm:flex-row lg:flex-col">
            <Button href="#contact">Оставить заявку</Button>
            <a className="inline-flex min-h-12 items-center text-sm font-semibold uppercase tracking-[0.1em] text-warm-white/75 transition-colors hover:text-white" href="#infrastructure">
              Посмотреть инфраструктуру
            </a>
          </div>
        </div>
      </Container>
    </section>
  );
}
