import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";

export function FinalCta() {
  return (
    <section className="bg-brand-red py-20 text-white">
      <Container className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-white/75">Следующий шаг</p>
          <h2 className="mt-4 max-w-3xl text-3xl font-semibold leading-tight md:text-5xl">
            Подберем формат размещения под вашу производственную модель
          </h2>
        </div>
        <Button className="bg-white text-brand-red hover:bg-warm-white" href="#contact">
          Оставить заявку
        </Button>
      </Container>
    </section>
  );
}
