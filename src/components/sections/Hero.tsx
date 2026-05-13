import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";

export function Hero() {
  return (
    <section className="bg-warm-white">
      <Container className="grid min-h-[calc(100vh-5rem)] gap-12 py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-24">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-red">
            Саратов · промышленная платформа
          </p>
          <h1 className="mt-6 max-w-4xl text-5xl font-semibold leading-[0.98] text-graphite sm:text-6xl lg:text-7xl">
            УК ТЕХНОПАРК
          </h1>
          <p className="mt-7 max-w-2xl text-lg leading-8 text-muted-text">
            Строгая инфраструктура для компаний, которым важны производственные
            мощности, понятная эксплуатация и среда деловых связей.
          </p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <Button href="#spaces">Подобрать площадку</Button>
            <Button href="#infrastructure" variant="secondary">
              Инфраструктура
            </Button>
          </div>
        </div>

        <div className="relative min-h-[420px] overflow-hidden bg-graphite">
          <div className="absolute inset-x-0 top-0 h-px bg-brand-red" />
          <div className="absolute inset-8 border border-warm-white/15" />
          <div className="absolute bottom-8 left-8 right-8 grid gap-4 text-warm-white sm:grid-cols-2">
            <div className="border-l-2 border-brand-red pl-5">
              <p className="text-4xl font-semibold">24/7</p>
              <p className="mt-2 text-sm leading-6 text-warm-white/65">доступ и эксплуатационная поддержка</p>
            </div>
            <div className="border-l-2 border-brand-red pl-5">
              <p className="text-4xl font-semibold">B2B</p>
              <p className="mt-2 text-sm leading-6 text-warm-white/65">среда для кооперации и роста</p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
