"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

import { Container } from "@/components/layout/Container";
import { SpaceCard } from "@/components/ui/SpaceCard";
import { floors, spaceTypes, type Space, type SpaceType } from "@/data/spaces";
import { cn } from "@/lib/utils";

type Filters = { type: SpaceType | "all"; floor: number | "all"; onlyFree: boolean };

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "h-10 rounded-md border px-4 text-sm whitespace-nowrap transition-colors duration-300",
        active ? "border-brand bg-brand text-white" : "border-line-strong text-foreground/80 hover:border-white/40",
      )}
    >
      {children}
    </button>
  );
}

export function SpacesCatalog({
  spaces,
  initialType,
  initialFloor,
}: {
  spaces: Space[];
  initialType?: string;
  initialFloor?: string;
}) {
  const [filters, setFilters] = useState<Filters>({
    type: initialType && initialType in spaceTypes ? (initialType as SpaceType) : "all",
    floor: initialFloor && floors.some((f) => String(f.number) === initialFloor) ? Number(initialFloor) : "all",
    onlyFree: false,
  });

  const update = (patch: Partial<Filters>) => {
    const next = { ...filters, ...patch };
    setFilters(next);
    // Синхронизируем фильтр с адресом, чтобы ссылкой можно было поделиться
    const params = new URLSearchParams();
    if (next.type !== "all") params.set("type", next.type);
    if (next.floor !== "all") params.set("floor", String(next.floor));
    const query = params.toString();
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  };

  const result = useMemo(
    () =>
      spaces.filter(
        (space) =>
          (filters.type === "all" || space.type === filters.type) &&
          (filters.floor === "all" || space.floor === filters.floor) &&
          (!filters.onlyFree || space.available),
      ),
    [filters, spaces],
  );

  return (
    <section className="py-12 md:py-16">
      <Container>
        <div className="sticky top-16 z-20 -mx-4 border-b bg-graphite-deep/90 px-4 py-4 backdrop-blur-md sm:-mx-6 sm:px-6 md:top-18 lg:-mx-10 lg:px-10">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="-mx-4 flex gap-2 no-scrollbar overflow-x-auto px-4 sm:mx-0 sm:px-0">
              <Chip active={filters.type === "all"} onClick={() => update({ type: "all" })}>
                Все типы
              </Chip>
              {(Object.keys(spaceTypes) as SpaceType[]).map((type) => (
                <Chip key={type} active={filters.type === type} onClick={() => update({ type })}>
                  {spaceTypes[type].plural}
                </Chip>
              ))}
            </div>
            <div className="-mx-4 flex items-center gap-2 no-scrollbar overflow-x-auto px-4 sm:mx-0 sm:px-0">
              <span className="type-eyebrow mr-1 text-steel">Этаж</span>
              <Chip active={filters.floor === "all"} onClick={() => update({ floor: "all" })}>
                Все
              </Chip>
              {[...floors]
                .reverse()
                // Этаж, который целиком занят, в фильтре не показываем
                .filter((floor) => !("occupied" in floor && floor.occupied))
                .map((floor) => (
                <Chip key={floor.number} active={filters.floor === floor.number} onClick={() => update({ floor: floor.number })}>
                  {floor.number}
                </Chip>
              ))}
              <label className="ml-3 flex shrink-0 cursor-pointer items-center gap-2 text-sm text-steel">
                <input
                  type="checkbox"
                  checked={filters.onlyFree}
                  onChange={(event) => update({ onlyFree: event.target.checked })}
                  className="size-4 accent-[var(--brand)]"
                />
                Только свободные
              </label>
            </div>
          </div>
        </div>

        <p className="type-eyebrow mt-8 text-steel" aria-live="polite">
          Найдено: <span className="text-foreground">{result.length}</span>
        </p>

        {result.length > 0 ? (
          <motion.div layout className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {result.map((space) => (
                <motion.article
                  key={space.slug}
                  layout
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.3 }}
                >
                  <SpaceCard space={space} />
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <div className="mt-6 rounded-lg border border-dashed border-line-strong p-12 text-center text-steel">
            По выбранным параметрам свободных помещений нет — оставьте заявку, и мы сообщим, когда появится вариант.
          </div>
        )}
      </Container>
    </section>
  );
}
