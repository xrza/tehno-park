import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { Container } from "@/components/layout/Container";
import { FadeUp, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";
import { Photo } from "@/components/ui/Photo";
import { site } from "@/data/site";
import { Eyebrow } from "./SectionHeader";

const directions = [
  { label: "Офисы", note: "от 15 м²", href: "/spaces?type=office" },
  { label: "Склады и производство", note: "от 300 м²", href: "/spaces?type=warehouse" },
  { label: "Конференц-зал", note: "до 100 мест", href: "/conference" },
];

export function Hero() {
  return (
    <section className="relative isolate flex min-h-svh flex-col overflow-hidden">
      <Photo src="/images/hero-facade.jpg" alt="Здание технопарка" priority className="absolute inset-0 -z-10" />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-graphite-deep via-graphite-deep/70 to-graphite-deep/0" />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-graphite-deep via-transparent to-graphite-deep/50" />
      <div className="bg-blueprint absolute inset-0 -z-10" />

      <Container className="flex flex-1 flex-col justify-center pt-32 pb-12 md:pt-40">
        <Stagger stagger={0.1}>
          <StaggerItem>
            <Eyebrow>Технопарк · {site.city}</Eyebrow>
          </StaggerItem>
          <StaggerItem>
            <h1 className="type-display mt-8 max-w-[14ch] text-balance">
              Пространство для <mark>работы</mark> и производства
            </h1>
          </StaggerItem>
          <StaggerItem>
            <p className="type-lead mt-8 max-w-xl text-pretty text-foreground/75">
              Четыре этажа под одной крышей: офисы, склады и производственные площади, конференц-зал и номера для гостей. Плюс
              круглосуточное видеонаблюдение, логистика и сервис — чтобы вы занимались бизнесом, а не зданием.
            </p>
          </StaggerItem>
          <StaggerItem className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="xl" className="group">
              <Link href="/spaces">
                Подобрать помещение
                <ArrowRight
                  data-icon="inline-end"
                  className="transition-transform duration-300 ease-soft group-hover:translate-x-1"
                />
              </Link>
            </Button>
            <Button asChild size="xl" variant="outline-inverse">
              <Link href="/contacts#form">Записаться на просмотр</Link>
            </Button>
          </StaggerItem>
        </Stagger>
      </Container>

      <FadeUp delay={0.5}>
        <Container className="pb-8 md:pb-12">
          <ul className="grid gap-px overflow-hidden rounded-lg border border-line-strong bg-line-strong sm:grid-cols-3">
            {directions.map((item, index) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className="group flex h-full items-end justify-between gap-4 bg-graphite-deep/80 p-4 backdrop-blur-md transition-colors duration-300 hover:bg-brand md:p-6"
                >
                  <span>
                    <span className="type-eyebrow text-steel group-hover:text-white/80">0{index + 1}</span>
                    <span className="mt-3 block text-lg font-medium tracking-tight md:text-xl">{item.label}</span>
                    <span className="mt-1 block font-mono text-sm text-steel group-hover:text-white/80">
                      {item.note}
                    </span>
                  </span>
                  <ArrowUpRight className="size-5 shrink-0 text-steel transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </FadeUp>
    </section>
  );
}
