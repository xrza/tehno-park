import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";

import { Container } from "@/components/layout/Container";
import { FadeUp } from "@/components/motion/Reveal";
import { BookingCalendar } from "@/components/sections/BookingCalendar";
import { Contact } from "@/components/sections/Contact";
import { PageHero } from "@/components/sections/PageHero";
import { Button } from "@/components/ui/button";
import { Photo } from "@/components/ui/Photo";
import { SpaceCard } from "@/components/ui/SpaceCard";
import { formatArea, spaceTypes } from "@/data/spaces";
import { getSpaceBySlug, listPublicCalendarBookings, listSpaces } from "@/lib/repository";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/spaces/[slug]">): Promise<Metadata> {
  const space = getSpaceBySlug((await params).slug);
  if (!space) return {};
  return { title: `${space.title} — ${formatArea(space.area)}`, description: space.description };
}

export default async function SpacePage({ params }: PageProps<"/spaces/[slug]">) {
  const space = getSpaceBySlug((await params).slug);
  if (!space) notFound();

  const type = spaceTypes[space.type];
  const related = listSpaces()
    .filter((item) => item.type === space.type && item.slug !== space.slug)
    .slice(0, 3);
  const calendarBookings = space.bookableMode !== "none" ? listPublicCalendarBookings(space.slug) : [];
  const specs = [
    { label: "Площадь", value: formatArea(space.area) },
    { label: "Этаж", value: String(space.floor) },
    { label: "Потолки", value: space.ceiling },
    { label: "Ставка", value: space.price },
  ];

  return (
    <>
      <PageHero
        eyebrow={`${type.label} · этаж ${space.floor}`}
        title={space.title}
        description={space.description}
        crumbs={[{ label: "Помещения", href: "/spaces" }, { label: space.title }]}
      />

      <section className="py-12 md:py-16">
        <Container className="grid gap-10 lg:grid-cols-12">
          <FadeUp className="grid grid-cols-2 gap-3 lg:col-span-8">
            <Photo
              src={space.images[0]}
              alt={space.title}
              priority
              sizes="(min-width: 1024px) 66vw, 100vw"
              className="col-span-2 aspect-16/10 rounded-lg"
            />
            {space.images.slice(1).map((src, index, rest) => {
              // Нечётное число фото: последнее растягиваем на всю ширину, чтобы не было пустой ячейки
              const wide = rest.length % 2 === 1 && index === rest.length - 1;
              return (
                <Photo
                  key={src}
                  src={src}
                  alt=""
                  sizes={wide ? "(min-width: 1024px) 66vw, 100vw" : "(min-width: 1024px) 33vw, 50vw"}
                  className={wide ? "col-span-2 aspect-16/9 rounded-lg" : "aspect-4/3 rounded-lg"}
                />
              );
            })}
          </FadeUp>

          <FadeUp delay={0.1} className="lg:col-span-4">
            <div className="sticky top-24 rounded-lg border bg-graphite p-6 md:p-8">
              <p className="type-eyebrow flex items-center gap-2">
                <span className={space.available ? "size-2 rounded-full bg-brand" : "size-2 rounded-full bg-steel"} />
                {space.available ? "Свободно к аренде" : "Сейчас занято"}
              </p>
              <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-md border bg-line">
                {specs.map((spec) => (
                  <div key={spec.label} className="bg-graphite-deep p-4">
                    <dt className="text-xs text-steel">{spec.label}</dt>
                    <dd className="mt-1 font-mono">{spec.value}</dd>
                  </div>
                ))}
              </dl>
              <ul className="mt-6 grid gap-3">
                {space.features.map((feature) => (
                  <li key={feature} className="flex gap-3 text-sm">
                    <Check className="mt-0.5 size-4 shrink-0 text-brand" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button asChild size="xl" className="group mt-8 w-full">
                <Link href={space.bookableMode !== "none" ? "#booking" : "#form"}>
                  {space.bookableMode !== "none"
                    ? "Выбрать дату в календаре"
                    : space.available
                      ? "Запросить условия"
                      : "Встать в лист ожидания"}
                  <ArrowRight
                    data-icon="inline-end"
                    className="transition-transform duration-300 ease-soft group-hover:translate-x-1"
                  />
                </Link>
              </Button>
              <p className="mt-3 text-center text-xs text-steel">
                {space.priceNote || "Ставка указана без НДС и коммунальных платежей"}
              </p>
            </div>
          </FadeUp>
        </Container>
      </section>

      {space.parts?.length ? (
        <section className="border-t py-16 md:py-24">
          <Container>
            <h2 className="type-h2">Состав помещения</h2>
            <div className="mt-10 grid gap-4 lg:grid-cols-2">
              {space.parts.map((part) => (
                <article key={part.title} className="flex flex-col overflow-hidden rounded-lg border bg-graphite">
                  <div className="grid grid-cols-2 gap-px bg-line">
                    {part.images.map((src) => (
                      <Photo
                        key={src}
                        src={src}
                        alt={part.title}
                        sizes={part.images.length === 1 ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"}
                        className={part.images.length === 1 ? "col-span-2 aspect-16/9" : "aspect-4/3"}
                      />
                    ))}
                  </div>
                  <div className="flex flex-1 flex-col p-6 md:p-8">
                    <h3 className="type-h3">{part.title}</h3>
                    <p className="mt-3 leading-relaxed text-steel">{part.description}</p>
                    <dl className="mt-auto grid grid-cols-2 gap-4 border-t pt-5 font-mono">
                      <div>
                        <dt className="text-xs text-steel">Площадь</dt>
                        <dd className="mt-1 text-lg">{formatArea(part.area)}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-steel">Потолки</dt>
                        <dd className="mt-1 text-lg">{part.ceiling}</dd>
                      </div>
                    </dl>
                    {part.note ? <p className="mt-4 text-sm text-brand">{part.note}</p> : null}
                  </div>
                </article>
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      {space.bookableMode !== "none" ? (
        <BookingCalendar
          eyebrow={space.type === "hotel" ? "Бронирование номера" : "Календарь бронирования"}
          title={space.type === "hotel" ? "Выберите даты проживания" : "Выберите дату и время"}
          description="Актуальная занятость из расписания технопарка. Оставьте заявку — менеджер подтвердит бронь."
          options={[
            {
              slug: space.slug,
              title: space.title,
              price: space.price,
              priceNote: space.priceNote,
              totalUnits: space.totalUnits,
              bookableMode: space.bookableMode,
              bookings: calendarBookings,
            },
          ]}
        />
      ) : null}

      {related.length > 0 ? (
        <section className="border-t bg-graphite py-16 md:py-24">
          <Container>
            <h2 className="type-h3">Похожие помещения</h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <SpaceCard key={item.slug} space={item} />
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      <Contact defaultTopic={space.type === "meeting" ? "conference" : space.type} defaultMessage={`Интересует помещение «${space.title}» (${formatArea(space.area)}).`} />
    </>
  );
}
