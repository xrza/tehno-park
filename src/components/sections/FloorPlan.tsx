"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight } from "lucide-react";

import { Container } from "@/components/layout/Container";
import { FadeUp } from "@/components/motion/Reveal";
import { floors } from "@/data/spaces";
import { cn } from "@/lib/utils";
import { SectionHeader } from "./SectionHeader";

/** Интерактивный разрез здания: выбор этажа показывает, что на нём расположено. */
export function FloorPlan() {
  const [active, setActive] = useState(floors[0].number);
  const floor = floors.find((item) => item.number === active) ?? floors[0];

  return (
    <section id="building" className="bg-blueprint py-24 md:py-32">
      <Container>
        <SectionHeader
          index="01"
          eyebrow="Здание"
          title={
            <>
              Четыре этажа — <mark>четыре сценария</mark> для бизнеса
            </>
          }
          description="Выберите этаж, чтобы посмотреть, какие помещения и сервисы на нём расположены."
        />

        <div className="mt-14 grid gap-8 md:mt-20 lg:grid-cols-12 lg:gap-12">
          {/* Разрез здания */}
          <FadeUp className="lg:col-span-7">
            <div className="relative" role="tablist" aria-label="Этажи здания">
              <div className="mx-auto mb-1 h-3 w-[86%] bg-graphite-raised [clip-path:polygon(4%_0,96%_0,100%_100%,0_100%)]" />
              <div className="grid gap-1">
                {floors.map((item) => {
                  const selected = item.number === active;
                  return (
                    <button
                      key={item.number}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActive(item.number)}
                      onMouseEnter={() => setActive(item.number)}
                      className={cn(
                        "group relative flex h-20 items-center gap-6 overflow-hidden rounded-sm border px-5 text-left transition-colors duration-300 md:h-24 md:px-8",
                        selected
                          ? "border-brand bg-brand/12"
                          : "border-line-strong bg-graphite/70 hover:border-white/30 hover:bg-graphite",
                      )}
                    >
                      <span
                        className={cn(
                          "text-4xl font-semibold tracking-tighter tabular-nums md:text-5xl",
                          selected ? "text-brand" : "text-steel/60",
                        )}
                      >
                        {item.number}
                      </span>
                      <span className="min-w-0">
                        <span className="type-eyebrow text-steel">Этаж</span>
                        <span className="mt-1.5 block truncate font-medium md:text-lg">{item.title}</span>
                      </span>
                      {/* окна */}
                      <span className="ml-auto hidden gap-2 sm:flex" aria-hidden="true">
                        {Array.from({ length: 6 }).map((_, i) => (
                          <span
                            key={i}
                            className={cn(
                              "h-7 w-4 border transition-colors duration-500",
                              selected ? "border-brand/60 bg-brand/30" : "border-line-strong bg-white/5",
                            )}
                            style={{ transitionDelay: `${i * 40}ms` }}
                          />
                        ))}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-1 h-2 bg-hazard opacity-60" />
            </div>
          </FadeUp>

          {/* Описание этажа */}
          <FadeUp delay={0.1} className="lg:col-span-5">
            <div className="h-full rounded-lg border bg-graphite p-6 md:p-10" role="tabpanel">
              <AnimatePresence mode="wait">
                <motion.div
                  key={floor.number}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="flex h-full flex-col"
                >
                  <p className="type-eyebrow text-steel">
                    Этаж <span className="text-brand">0{floor.number}</span>
                    {floor.area ? ` · ${floor.area}` : null}
                  </p>
                  <h3 className="type-h2 mt-6 text-balance">{floor.title}</h3>
                  <p className="mt-5 leading-relaxed text-steel">{floor.description}</p>
                  <ul className="mt-8 flex flex-wrap gap-2">
                    {floor.tags.map((tag) => (
                      <li key={tag} className="rounded-sm border border-line-strong px-3 py-1.5 font-mono text-xs uppercase">
                        {tag}
                      </li>
                    ))}
                  </ul>
                  {"occupied" in floor && floor.occupied ? (
                    <p className="mt-auto pt-10 font-medium text-steel">Свободных помещений нет</p>
                  ) : (
                    <Link
                      href={floor.number === 4 ? "/conference" : `/spaces?floor=${floor.number}`}
                      className="group mt-auto inline-flex items-center gap-2 pt-10 font-medium text-brand"
                    >
                      {floor.number === 4 ? "Смотреть этаж и конференц-зал" : "Свободные помещения на этаже"}
                      <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </Link>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </FadeUp>
        </div>
      </Container>
    </section>
  );
}
