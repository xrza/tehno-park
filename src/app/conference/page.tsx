import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

import { Container } from "@/components/layout/Container";
import { FadeUp, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { BookingCalendar, type BookableSpaceOption } from "@/components/sections/BookingCalendar";
import { Contact } from "@/components/sections/Contact";
import { PageHero } from "@/components/sections/PageHero";
import { SectionHeader } from "@/components/sections/SectionHeader";
import { Button } from "@/components/ui/button";
import { Photo } from "@/components/ui/Photo";
import { conference } from "@/data/conference";
import { getSpaceBySlug, listPublicCalendarBookings } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Конференц-зал",
  description: "Конференц-зал на 100 мест и переговорная на 4 этаже для мероприятий, обучений и встреч.",
};

export default function ConferencePage() {
  const hall = getSpaceBySlug("konferents-zal");
  const meetingRoom = getSpaceBySlug("peregovornaya");

  const bookingOptions: BookableSpaceOption[] = [hall, meetingRoom]
    .filter((s): s is NonNullable<typeof s> => Boolean(s && s.bookableMode !== "none"))
    .map((s) => ({
      slug: s.slug,
      title: s.title,
      price: s.price,
      priceNote: s.priceNote,
      totalUnits: s.totalUnits,
      bookableMode: s.bookableMode,
      bookings: listPublicCalendarBookings(s.slug),
    }));

  const hallPrice = hall?.price ?? conference.price;

  return (
    <>
      <PageHero
        eyebrow={`Конференц-зал · этаж ${conference.floor}`}
        title={
          <>
            Площадка для событий на <mark>100 гостей</mark>
          </>
        }
        description="Светлый трансформируемый зал 206 м² с мебелью и переговорной рядом. Аудиооборудование и пресс-волл — по запросу."
        image="/images/floor4/conference-2.jpg"
        crumbs={[{ label: "Конференц-зал" }]}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-8">
          <Button asChild size="xl" className="group">
            <Link href="#booking">
              Выбрать дату и забронировать
              <ArrowRight data-icon="inline-end" className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </Button>
          <p className="font-mono text-steel">
            {conference.area} · <span className="text-foreground">{hallPrice}</span>
          </p>
        </div>
      </PageHero>

      <section className="py-16 md:py-24">
        <Container>
          <FadeUp className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {conference.images.map((src, index) => (
              <Photo
                key={src}
                src={src}
                alt={index === 2 ? "Переговорная" : "Конференц-зал"}
                sizes={index === 0 ? "(min-width: 768px) 66vw, 100vw" : "(min-width: 768px) 33vw, 50vw"}
                className={
                  index === 0 ? "col-span-2 aspect-4/3 rounded-lg md:row-span-2 md:aspect-auto" : "aspect-4/3 rounded-lg"
                }
              />
            ))}
          </FadeUp>
        </Container>
      </section>

      <section className="border-y bg-graphite py-16 md:py-24">
        <Container className="grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeader eyebrow="Вместимость" title="Рассадка под формат" />
            <Stagger className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-line">
              {conference.layouts.map((layout) => (
                <StaggerItem key={layout.name} className="bg-graphite-deep p-6">
                  <p className="text-5xl font-semibold tracking-tighter">{layout.capacity}</p>
                  <p className="mt-2 text-steel">{layout.name}</p>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
          <div>
            <SectionHeader eyebrow="Оснащение" title="Всё включено в аренду" />
            <Stagger as="ul" className="mt-10 grid gap-px overflow-hidden rounded-lg border bg-line sm:grid-cols-2">
              {conference.equipment.map((item) => (
                <StaggerItem as="li" key={item} className="flex gap-3 bg-graphite-deep p-5">
                  <Check className="mt-0.5 size-4 shrink-0 text-brand" />
                  {item}
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </Container>
      </section>

      <section id="meeting-room" className="py-16 md:py-24">
        <Container className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          <FadeUp className="lg:col-span-7">
            <Photo
              src={conference.meetingRoom.image}
              alt="Переговорная на 4 этаже"
              sizes="(min-width: 1024px) 55vw, 100vw"
              className="aspect-4/3 rounded-lg"
            />
          </FadeUp>
          <div className="lg:col-span-5">
            <SectionHeader
              eyebrow={`Этаж ${conference.meetingRoom.floor}`}
              title={conference.meetingRoom.title}
              description={conference.meetingRoom.description}
            />
            <FadeUp delay={0.1}>
              <p className="mt-8 font-mono text-steel">
                Площадь <span className="text-foreground">{conference.meetingRoom.area}</span>
              </p>
              <ul className="mt-6 grid gap-3">
                {conference.meetingRoom.features.map((feature) => (
                  <li key={feature} className="flex gap-3">
                    <Check className="mt-1 size-4 shrink-0 text-brand" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button asChild size="xl" className="group mt-10">
                <Link href="#booking">
                  Забронировать переговорную
                  <ArrowRight data-icon="inline-end" className="transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </Button>
            </FadeUp>
          </div>
        </Container>
      </section>

      <section id="dining" className="border-t bg-graphite py-16 md:py-24">
        <Container>
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <SectionHeader
              eyebrow={`Этаж ${conference.dining.floor}`}
              title={conference.dining.title}
              description={conference.dining.description}
            />
            <FadeUp delay={0.1}>
              <Button asChild size="xl" variant="outline" className="group">
                <Link href="#form">
                  Заказать кофе-брейк или фуршет
                  <ArrowRight data-icon="inline-end" className="transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </Button>
            </FadeUp>
          </div>
          <Stagger className="mt-10 grid gap-4 md:grid-cols-2">
            <StaggerItem as="article" className="overflow-hidden rounded-lg border bg-graphite-deep">
              <Photo src={conference.dining.hall.image} alt="Обеденный зал" sizes="(min-width: 768px) 50vw, 100vw" className="aspect-4/3" />
              <div className="p-6 md:p-8">
                <h3 className="type-h3">Обеденный зал</h3>
                <p className="mt-3 font-mono text-steel">
                  <span className="text-foreground">{conference.dining.hall.area}</span> · {conference.dining.hall.seats}
                </p>
              </div>
            </StaggerItem>
            <StaggerItem as="article" className="overflow-hidden rounded-lg border bg-graphite-deep">
              <Photo src={conference.dining.kitchen.image} alt="Кухня" sizes="(min-width: 768px) 50vw, 100vw" className="aspect-4/3" />
              <div className="p-6 md:p-8">
                <h3 className="type-h3">Кухня</h3>
                <p className="mt-3 font-mono text-steel">
                  <span className="text-foreground">{conference.dining.kitchen.area}</span> · всё необходимое
                </p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {conference.dining.kitchen.features.map((feature) => (
                    <li key={feature} className="rounded-sm border border-line-strong px-3 py-1.5 font-mono text-xs uppercase">
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            </StaggerItem>
          </Stagger>
        </Container>
      </section>

      <section className="border-t py-16 md:py-24">
        <Container>
          <SectionHeader eyebrow="Форматы" title="Для каких событий подходит зал" />
          <Stagger className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {conference.formats.map((format, index) => (
              <StaggerItem key={format.title} className="rounded-lg border bg-graphite p-6">
                <p className="type-eyebrow text-brand">0{index + 1}</p>
                <h3 className="type-h3 mt-6">{format.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-steel">{format.text}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </Container>
      </section>

      {bookingOptions.length > 0 ? (
        <BookingCalendar
          eyebrow="Онлайн-расписание"
          title="Календарь конференц-зала и переговорной"
          description="Выберите площадку, дату и удобные часы. После отправки заявки менеджер свяжется с вами и подтвердит бронь."
          options={bookingOptions}
        />
      ) : null}

      <Contact defaultTopic="conference" defaultMessage="Дата мероприятия, количество гостей, формат рассадки:" />
    </>
  );
}
