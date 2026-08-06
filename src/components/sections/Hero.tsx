import Image from "next/image";

import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";

export function Hero() {
  return (
    <section className="bg-deep-black py-12 text-white sm:py-16">
      <Container>
        <div className="grid min-h-[560px] items-center gap-10 py-4 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-red">
              Управляющая компания · промышленная площадка
            </p>
            <h1 className="mt-7 max-w-4xl text-5xl font-semibold leading-[0.96] text-white sm:text-6xl lg:text-7xl">
              Инфраструктура для производственного бизнеса
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-warm-white/72">
              УК ТЕХНОПАРК — площадка для компаний, которым нужны помещения, инженерная инфраструктура и деловая среда в Саратове.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button href="#contact">Стать резидентом</Button>
              <Button href="#spaces" variant="light">
                Смотреть помещения
              </Button>
            </div>
          </div>

          <div className="relative aspect-[1264/841] w-full overflow-hidden rounded-lg border border-warm-white/14 bg-graphite shadow-[0_30px_90px_rgba(0,0,0,0.32)]">
            <Image
              src="/hero-office.png"
              alt="Современное пространство технопарка"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-[linear-gradient(120deg,rgba(23,25,28,0.18),transparent_42%),linear-gradient(0deg,rgba(23,25,28,0.22),transparent_55%)]" />
          </div>
        </div>
      </Container>
    </section>
  );
}
