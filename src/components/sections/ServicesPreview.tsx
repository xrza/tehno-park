import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Container } from "@/components/layout/Container";
import { FadeUp, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { services } from "@/data/services";
import { SectionHeader } from "./SectionHeader";

export function ServicesPreview() {
  return (
    <section id="services" className="border-t bg-graphite py-24 md:py-32">
      <Container>
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeader
            index="03"
            eyebrow="Услуги"
            title={
              <>
                Всё для работы — <mark>уже в здании</mark>
              </>
            }
            description="Берём на себя эксплуатацию, безопасность и сервис, чтобы арендаторы занимались своим делом."
          />
          <FadeUp delay={0.1}>
            <Link
              href="/services"
              className="group inline-flex items-center gap-2 border-b border-brand pb-1 text-[0.9375rem] font-medium"
            >
              Все услуги
              <ArrowUpRight className="size-4 text-brand transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </FadeUp>
        </div>

        <Stagger className="mt-14 grid gap-px overflow-hidden rounded-lg border bg-line sm:grid-cols-2 md:mt-20 lg:grid-cols-3">
          {services.map(({ title, description, icon: Icon }, index) => (
            <StaggerItem key={title} as="article" className="group bg-graphite p-6 transition-colors duration-300 hover:bg-graphite-raised md:p-8">
              <div className="flex items-start justify-between">
                <span className="grid size-12 place-items-center rounded-md border border-line-strong text-brand transition-colors duration-300 group-hover:border-brand group-hover:bg-brand group-hover:text-white">
                  <Icon className="size-5" strokeWidth={1.5} />
                </span>
                <span className="type-eyebrow text-steel/60">{String(index + 1).padStart(2, "0")}</span>
              </div>
              <h3 className="type-h3 mt-8">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-steel">{description}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
    </section>
  );
}
