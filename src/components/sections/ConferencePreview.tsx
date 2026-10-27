import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Container } from "@/components/layout/Container";
import { FadeUp, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";
import { Photo } from "@/components/ui/Photo";
import { conference } from "@/data/conference";
import { SectionHeader } from "./SectionHeader";

export function ConferencePreview() {
  return (
    <section className="py-24 md:py-32">
      <Container className="grid gap-12 lg:grid-cols-12 lg:gap-12">
        <FadeUp className="grid grid-cols-6 gap-3 lg:col-span-7">
          <Photo
            src={conference.images[0]}
            alt="Конференц-зал технопарка"
            sizes="(min-width: 1024px) 55vw, 100vw"
            className="col-span-6 aspect-16/10 rounded-lg"
          />
          <Photo
            src={conference.images[1]}
            alt="Мероприятие в конференц-зале"
            sizes="(min-width: 1024px) 25vw, 50vw"
            className="col-span-3 aspect-4/3 rounded-lg"
          />
          <Photo
            src={conference.images[2]}
            alt="Переговорная"
            sizes="(min-width: 1024px) 25vw, 50vw"
            className="col-span-3 aspect-4/3 rounded-lg"
          />
        </FadeUp>

        <div className="flex flex-col justify-center lg:col-span-5">
          <SectionHeader
            index="04"
            eyebrow="Конференц-зал"
            title={
              <>
                Зал на <mark>100 мест</mark> для ваших событий
              </>
            }
            description="Конференции, обучения и презентации на четвёртом этаже: зал 206 м² с мебелью, переговорная рядом, аудиооборудование и пресс-волл по запросу."
          />

          <Stagger className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-line">
            {conference.layouts.map((layout) => (
              <StaggerItem key={layout.name} className="bg-graphite-deep p-5">
                <p className="text-3xl font-semibold tracking-tight">{layout.capacity}</p>
                <p className="mt-1 text-sm text-steel">{layout.name}</p>
              </StaggerItem>
            ))}
          </Stagger>

          <FadeUp delay={0.2} className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button asChild size="xl" className="group">
              <Link href="/contacts?topic=conference#form">
                Забронировать
                <ArrowRight
                  data-icon="inline-end"
                  className="transition-transform duration-300 ease-soft group-hover:translate-x-1"
                />
              </Link>
            </Button>
            <Button asChild size="xl" variant="outline">
              <Link href="/conference">Подробнее о зале</Link>
            </Button>
          </FadeUp>
        </div>
      </Container>
    </section>
  );
}
