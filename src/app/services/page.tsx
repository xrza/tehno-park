import type { Metadata } from "next";
import { Check } from "lucide-react";

import { Container } from "@/components/layout/Container";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { Contact } from "@/components/sections/Contact";
import { PageHero } from "@/components/sections/PageHero";
import { services } from "@/data/services";

export const metadata: Metadata = {
  title: "Услуги",
  description: "Сервисы технопарка: круглосуточное видеонаблюдение, связь, логистика, клининг, парковка, конференц-зал и юридический адрес.",
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Услуги"
        title={
          <>
            Сервис, который <mark>работает за вас</mark>
          </>
        }
        description="Эксплуатация, безопасность, связь и логистика уже включены в инфраструктуру здания. Дополнительные услуги подключаются по заявке."
        image="/images/warehouse/sklad-2.jpg"
        crumbs={[{ label: "Услуги" }]}
      />

      <section className="py-16 md:py-24">
        <Container>
          <Stagger className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {services.map(({ title, description, details, icon: Icon }, index) => (
              <StaggerItem
                key={title}
                as="article"
                className="group flex flex-col rounded-lg border bg-graphite p-6 transition-colors duration-300 hover:border-brand/60 md:p-8"
              >
                <div className="flex items-start justify-between">
                  <span className="grid size-14 place-items-center rounded-md bg-brand/12 text-brand transition-colors duration-300 group-hover:bg-brand group-hover:text-white">
                    <Icon className="size-6" strokeWidth={1.5} />
                  </span>
                  <span className="type-eyebrow text-steel/60">{String(index + 1).padStart(2, "0")}</span>
                </div>
                <h2 className="type-h3 mt-8">{title}</h2>
                <p className="mt-3 leading-relaxed text-steel">{description}</p>
                <ul className="mt-6 grid gap-2.5 border-t pt-6">
                  {details.map((detail) => (
                    <li key={detail} className="flex gap-3 text-sm">
                      <Check className="mt-0.5 size-4 shrink-0 text-brand" />
                      {detail}
                    </li>
                  ))}
                </ul>
              </StaggerItem>
            ))}
          </Stagger>
        </Container>
      </section>

      <Contact defaultTopic="services" />
    </>
  );
}
