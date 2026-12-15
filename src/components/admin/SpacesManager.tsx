"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp, ExternalLink, Save } from "lucide-react";

import { toggleSpaceAvailableAction, updateSpaceAction } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatArea, spaceTypes, type SpaceType } from "@/data/spaces";
import type { BookableMode } from "@/lib/booking-utils";
import type { SpaceRecord } from "@/lib/repository";
import { cn } from "@/lib/utils";

const inputClass = "h-10 rounded-md border-line-strong bg-graphite-deep/70 px-3 text-sm";

const MODE_LABELS: Record<BookableMode, string> = {
  none: "Обычная аренда (заявка)",
  hourly: "Почасовой календарь",
  daily: "Посуточный календарь (номера)",
};

export function SpacesManager({ spaces }: { spaces: SpaceRecord[] }) {
  const [typeFilter, setTypeFilter] = useState<SpaceType | "all">("all");
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const filtered = spaces.filter((s) => typeFilter === "all" || s.type === typeFilter);

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTypeFilter("all")}
          className={cn(
            "h-9 rounded-md border px-3 text-sm transition-colors",
            typeFilter === "all" ? "border-brand bg-brand text-white" : "border-line-strong text-steel hover:text-foreground",
          )}
        >
          Все ({spaces.length})
        </button>
        {(Object.keys(spaceTypes) as SpaceType[]).map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setTypeFilter(type)}
            className={cn(
              "h-9 rounded-md border px-3 text-sm transition-colors",
              typeFilter === type ? "border-brand bg-brand text-white" : "border-line-strong text-steel hover:text-foreground",
            )}
          >
            {spaceTypes[type].plural}
          </button>
        ))}
      </div>

      {feedback ? (
        <div
          className={
            feedback.type === "ok"
              ? "rounded-md border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300"
              : "rounded-md border border-brand/40 bg-brand/10 px-4 py-3 text-sm text-brand"
          }
        >
          {feedback.text}
        </div>
      ) : null}

      <div className="grid gap-4">
        {filtered.map((space) => (
          <SpaceRow key={space.slug} space={space} onFeedback={setFeedback} />
        ))}
      </div>
    </div>
  );
}

function SpaceRow({
  space,
  onFeedback,
}: {
  space: SpaceRecord;
  onFeedback: (fb: { type: "ok" | "err"; text: string } | null) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [pending, startTransition] = useTransition();

  const [title, setTitle] = useState(space.title);
  const [floor, setFloor] = useState(String(space.floor));
  const [area, setArea] = useState(String(space.area));
  const [ceiling, setCeiling] = useState(space.ceiling);
  const [price, setPrice] = useState(space.price);
  const [priceNote, setPriceNote] = useState(space.priceNote);
  const [available, setAvailable] = useState(space.available);
  const [totalUnits, setTotalUnits] = useState(String(space.totalUnits));
  const [bookableMode, setBookableMode] = useState<BookableMode>(space.bookableMode);
  const [description, setDescription] = useState(space.description);
  const [featuresText, setFeaturesText] = useState(space.features.join("\n"));

  const quickToggle = () => {
    const next = !available;
    setAvailable(next);
    onFeedback(null);
    startTransition(async () => {
      const res = await toggleSpaceAvailableAction(space.slug, next);
      if (res.ok) onFeedback({ type: "ok", text: res.message ?? "Статус обновлён" });
      else {
        setAvailable(!next);
        onFeedback({ type: "err", text: res.error });
      }
    });
  };

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    onFeedback(null);
    startTransition(async () => {
      const res = await updateSpaceAction({
        slug: space.slug,
        title,
        floor: Number(floor),
        area: Number(area),
        ceiling,
        price,
        priceNote,
        available,
        totalUnits: Number(totalUnits),
        bookableMode,
        description,
        featuresText,
      });
      if (res.ok) {
        onFeedback({ type: "ok", text: `${title}: ${res.message ?? "сохранено"}` });
        setExpanded(false);
      } else {
        onFeedback({ type: "err", text: res.error });
      }
    });
  };

  return (
    <div className="rounded-lg border bg-graphite">
      <div className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-steel">
            <span>{spaceTypes[space.type].label}</span>
            <span>·</span>
            <span>Этаж {space.floor}</span>
            <span>·</span>
            <span>{formatArea(space.area)}</span>
            {space.bookableMode !== "none" ? (
              <>
                <span>·</span>
                <span className="text-brand">{MODE_LABELS[space.bookableMode]}</span>
              </>
            ) : null}
          </div>
          <h3 className="mt-1 text-lg font-medium">{title}</h3>
          <p className="mt-0.5 font-mono text-sm text-foreground/90">
            Тариф: <span className="text-brand">{price}</span>
            {priceNote ? <span className="ml-2 text-xs text-steel">({priceNote})</span> : null}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={pending}
            onClick={quickToggle}
            className={cn(
              "h-9 rounded-md border px-3 font-mono text-xs uppercase transition-colors",
              available
                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                : "border-line-strong bg-graphite-deep text-steel hover:text-foreground",
            )}
          >
            {available ? "Свободно" : "Занято"}
          </button>

          <Button asChild variant="outline" size="sm">
            <Link href={`/spaces/${space.slug}`} target="_blank">
              <ExternalLink className="size-3.5" />
            </Link>
          </Button>

          <Button type="button" variant="outline" size="sm" onClick={() => setExpanded((v) => !v)}>
            Тариф и детали
            {expanded ? <ChevronUp className="ml-1.5 size-4" /> : <ChevronDown className="ml-1.5 size-4" />}
          </Button>
        </div>
      </div>

      {expanded ? (
        <form onSubmit={handleSave} className="border-t bg-graphite-deep/40 p-4 sm:p-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="grid gap-1.5 sm:col-span-2">
              <Label className="text-xs text-steel">Название</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} required className={inputClass} />
            </div>
            <div className="grid gap-1.5">
              <Label className="text-xs text-steel">Тариф / ставка *</Label>
              <Input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="например: 950 ₽/м² в мес" required className={inputClass} />
            </div>
            <div className="grid gap-1.5">
              <Label className="text-xs text-steel">Примечание к тарифу</Label>
              <Input value={priceNote} onChange={(e) => setPriceNote(e.target.value)} placeholder="без НДС / скидка арендаторам" className={inputClass} />
            </div>

            <div className="grid gap-1.5">
              <Label className="text-xs text-steel">Площадь (м²)</Label>
              <Input type="number" min={1} value={area} onChange={(e) => setArea(e.target.value)} required className={inputClass} />
            </div>
            <div className="grid gap-1.5">
              <Label className="text-xs text-steel">Этаж</Label>
              <Input type="number" min={1} max={10} value={floor} onChange={(e) => setFloor(e.target.value)} required className={inputClass} />
            </div>
            <div className="grid gap-1.5">
              <Label className="text-xs text-steel">Потолки</Label>
              <Input value={ceiling} onChange={(e) => setCeiling(e.target.value)} required className={inputClass} />
            </div>
            <div className="grid gap-1.5">
              <Label className="text-xs text-steel">Кол-во единиц / номеров</Label>
              <Input type="number" min={1} max={50} value={totalUnits} onChange={(e) => setTotalUnits(e.target.value)} required className={inputClass} />
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label className="text-xs text-steel">Режим календаря бронирования</Label>
              <select
                value={bookableMode}
                onChange={(e) => setBookableMode(e.target.value as BookableMode)}
                className="h-10 rounded-md border border-line-strong bg-graphite-deep/70 px-3 text-sm"
              >
                <option value="none">Обычная аренда (форма заявки)</option>
                <option value="hourly">Почасовой календарь (зал / переговорная)</option>
                <option value="daily">Посуточный календарь (номера)</option>
              </select>
            </div>
            <div className="flex items-end pb-2">
              <label className="flex cursor-pointer items-center gap-2.5 text-sm">
                <input
                  type="checkbox"
                  checked={available}
                  onChange={(e) => setAvailable(e.target.checked)}
                  className="size-4 accent-[var(--brand)]"
                />
                Помещение доступно (показывать статус «Свободно»)
              </label>
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label className="text-xs text-steel">Описание</Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="min-h-28 rounded-md border-line-strong bg-graphite-deep/70 p-3 text-sm"
              />
            </div>
            <div className="grid gap-1.5">
              <Label className="text-xs text-steel">Особенности (каждая с новой строки)</Label>
              <Textarea
                value={featuresText}
                onChange={(e) => setFeaturesText(e.target.value)}
                className="min-h-28 rounded-md border-line-strong bg-graphite-deep/70 p-3 text-sm"
              />
            </div>
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setExpanded(false)}>
              Свернуть
            </Button>
            <Button type="submit" disabled={pending}>
              <Save className="mr-1.5 size-4" /> Сохранить изменения
            </Button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
