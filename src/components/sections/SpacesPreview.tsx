import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Container } from "@/components/layout/Container";
import { FadeUp, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { Photo } from "@/components/ui/Photo";
import { spaceTypes, type SpaceType } from "@/data/spaces";
import { SectionHeader } from "./SectionHeader";

const order: SpaceType[] = ["office", "warehouse", "meeting", "hotel"];

export function SpacesPreview() {
  return (
    <section id="spaces" className="py-24 md:py-32">
      <Container>
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeader
            index="02"
            eyebrow="Помещения"
            title={
              <>
                Площади под <mark>любую</mark> задачу
              </>
            }
            description="От кабинета 15 м² до ангара 2 271 м² с потолками 11 м. Все помещения — с отоплением, круглосуточным видеонаблюдением и инженерией."
          />
          <FadeUp delay={0.1}>
            <Link
              href="/spaces"
              className="group inline-flex items-center gap-2 border-b border-brand pb-1 text-[0.9375rem] font-medium"
            >
              Весь каталог
              <ArrowUpRight className="size-4 text-brand transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </FadeUp>
        </div>

        <Stagger className="mt-14 grid gap-4 md:mt-20 md:grid-cols-2 xl:grid-cols-4">
          {order.map((type, index) => {
            const info = spaceTypes[type];

            return (
              <StaggerItem key={type} as="article">
                <Link href={`/spaces?type=${type}`} className="group relative block overflow-hidden rounded-lg">
                  <Photo
                    src={info.image}
                    alt={info.plural}
                    sizes="(min-width: 1280px) 25vw, (min-width: 768px) 50vw, 100vw"
                    shade
                    zoomOnHover
                    className="aspect-3/4"
                  />
                  <div className="absolute inset-0 flex flex-col justify-between p-6 md:p-8">
                    <div className="flex items-center justify-between">
                      <span className="type-eyebrow text-white/70">0{index + 1}</span>
                      <span className="grid size-11 place-items-center rounded-md border border-white/25 bg-graphite-deep/40 backdrop-blur transition-colors duration-300 group-hover:border-brand group-hover:bg-brand">
                        <ArrowUpRight className="size-5" />
                      </span>
                    </div>
                    <div>
                      <h3 className="text-2xl font-semibold tracking-tight text-balance xl:text-3xl">{info.plural}</h3>
                      <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/75">{info.description}</p>
                      <p className="mt-6 flex gap-6 border-t border-white/15 pt-4 font-mono text-sm">
                        <span>{info.areaNote}</span>
                        <span className="text-brand">{info.freeNote}</span>
                      </p>
                    </div>
                  </div>
                </Link>
              </StaggerItem>
            );
          })}
        </Stagger>
      </Container>
    </section>
  );
}
