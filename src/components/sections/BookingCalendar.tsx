"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight, CircleCheck, Clock, LoaderCircle } from "lucide-react";

import { submitPublicBookingAction } from "@/app/actions/booking";
import { Container } from "@/components/layout/Container";
import { SectionHeader } from "@/components/sections/SectionHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  addDaysIso,
  buildMonthGrid,
  diffDaysIso,
  formatRuDate,
  getDailyMinAvailable,
  getDailyOccupiedUnits,
  getHourlyBusyRanges,
  isHourlySlotFree,
  MONTHS_RU,
  TIME_OPTIONS,
  todayIso,
  WEEKDAYS_SHORT,
  type BookableMode,
  type CalendarBookingItem,
} from "@/lib/booking-utils";
import { cn } from "@/lib/utils";

export type BookableSpaceOption = {
  slug: string;
  title: string;
  price: string;
  priceNote: string;
  totalUnits: number;
  bookableMode: BookableMode;
  bookings: CalendarBookingItem[];
};

const fieldClass =
  "h-11 rounded-md border-line-strong bg-graphite-deep/70 px-3.5 text-sm shadow-none focus-visible:border-brand focus-visible:ring-0";

export function BookingCalendar({
  options,
  eyebrow = "Календарь бронирования",
  title = "Выберите свободные даты",
  description = "Зелёные даты свободны. Оставьте заявку на нужный период — менеджер подтвердит бронь и выставит счёт.",
}: {
  options: BookableSpaceOption[];
  eyebrow?: string;
  title?: string;
  description?: string;
}) {
  const [selectedSlug, setSelectedSlug] = useState(options[0]?.slug ?? "");
  const activeOption = options.find((o) => o.slug === selectedSlug) ?? options[0];

  const today = todayIso();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());

  // Выбранный день/диапазон
  const [startDate, setStartDate] = useState<string>(today);
  const [endDate, setEndDate] = useState<string>(addDaysIso(today, 1));
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("14:00");
  const [units, setUnits] = useState(1);
  const [guestsCount, setGuestsCount] = useState("");

  // Поля клиента
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [company, setCompany] = useState("");
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");

  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);

  const grid = useMemo(() => buildMonthGrid(year, month), [year, month]);

  if (!activeOption) return null;

  const isHourly = activeOption.bookableMode === "hourly";
  const busyRangesForDay = isHourly ? getHourlyBusyRanges(activeOption.bookings, startDate) : [];
  const hourlyAvailable = isHourly ? isHourlySlotFree(activeOption.bookings, startDate, startTime, endTime) : true;
  const dailyMinFree = !isHourly
    ? getDailyMinAvailable(activeOption.bookings, activeOption.totalUnits, startDate, endDate)
    : 1;
  const nights = !isHourly ? Math.max(1, diffDaysIso(startDate, endDate)) : 0;

  const prevMonth = () => {
    if (month === 0) {
      setYear((y) => y - 1);
      setMonth(11);
    } else setMonth((m) => m - 1);
  };

  const nextMonth = () => {
    if (month === 11) {
      setYear((y) => y + 1);
      setMonth(0);
    } else setMonth((m) => m + 1);
  };

  const handleDayClick = (date: string) => {
    if (date < today) return;
    setResult(null);
    if (isHourly) {
      setStartDate(date);
      setEndDate(date);
    } else {
      // Выбор диапазона заезд -> выезд
      if (startDate && endDate && endDate > startDate && date <= startDate) {
        setStartDate(date);
        setEndDate(addDaysIso(date, 1));
      } else if (date > startDate && endDate === addDaysIso(startDate, 1)) {
        setEndDate(date);
      } else {
        setStartDate(date);
        setEndDate(addDaysIso(date, 1));
      }
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setResult(null);
    startTransition(async () => {
      const res = await submitPublicBookingAction({
        spaceSlug: activeOption.slug,
        startDate,
        endDate: isHourly ? startDate : endDate,
        startTime: isHourly ? startTime : undefined,
        endTime: isHourly ? endTime : undefined,
        units: isHourly ? 1 : units,
        guestsCount: guestsCount ? Number(guestsCount) : undefined,
        customerName,
        customerPhone,
        customerEmail,
        company,
        notes,
        consent,
        honeypot,
      });
      setResult(res);
      if (res.ok) {
        setCustomerName("");
        setCustomerPhone("");
        setCustomerEmail("");
        setCompany("");
        setNotes("");
      }
    });
  };

  return (
    <section id="booking" className="border-t bg-graphite-deep py-16 md:py-24">
      <Container>
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeader eyebrow={eyebrow} title={title} description={description} />
          {options.length > 1 ? (
            <div className="flex flex-wrap gap-2">
              {options.map((option) => (
                <button
                  key={option.slug}
                  type="button"
                  onClick={() => {
                    setSelectedSlug(option.slug);
                    setResult(null);
                  }}
                  className={cn(
                    "h-10 rounded-md border px-4 text-sm font-medium transition-colors",
                    option.slug === activeOption.slug
                      ? "border-brand bg-brand text-white"
                      : "border-line-strong text-steel hover:border-white/40 hover:text-foreground",
                  )}
                >
                  {option.title}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Левая часть: календарь и слоты */}
          <div className="rounded-lg border bg-graphite p-5 sm:p-6 lg:col-span-7">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Button type="button" variant="outline" size="icon-sm" onClick={prevMonth} aria-label="Предыдущий месяц">
                  <ChevronLeft className="size-4" />
                </Button>
                <p className="min-w-40 text-center text-base font-medium">
                  {MONTHS_RU[month]} {year}
                </p>
                <Button type="button" variant="outline" size="icon-sm" onClick={nextMonth} aria-label="Следующий месяц">
                  <ChevronRight className="size-4" />
                </Button>
              </div>

              <div className="hidden items-center gap-3 font-mono text-xs text-steel sm:flex">
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-emerald-400" /> Свободно
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-amber-400" /> Частично
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-brand" /> Занято
                </span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-7 gap-1 text-center font-mono text-xs text-steel">
              {WEEKDAYS_SHORT.map((d) => (
                <div key={d} className="py-1.5">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {grid.map((cell) => {
                const isPast = cell.date < today;
                let state: "free" | "partial" | "full" = "free";
                let sublabel = "";

                if (isHourly) {
                  const busy = getHourlyBusyRanges(activeOption.bookings, cell.date);
                  const isFullBlock = busy.some((r) => r.startTime <= "08:00" && r.endTime >= "22:00");
                  if (isFullBlock) {
                    state = "full";
                    sublabel = "занято";
                  } else if (busy.length > 0) {
                    state = "partial";
                    sublabel = `${busy.length} зан.`;
                  }
                } else {
                  const used = getDailyOccupiedUnits(activeOption.bookings, cell.date);
                  const free = Math.max(0, activeOption.totalUnits - used);
                  if (free === 0) {
                    state = "full";
                    sublabel = "нет";
                  } else if (used > 0) {
                    state = "partial";
                    sublabel = activeOption.totalUnits > 1 ? `${free} св.` : "занято";
                  } else if (activeOption.totalUnits > 1 && cell.inMonth && !isPast) {
                    sublabel = `${free} св.`;
                  }
                }

                const isSelected = isHourly
                  ? cell.date === startDate
                  : cell.date >= startDate && cell.date < endDate;
                const isCheckout = !isHourly && cell.date === endDate;

                return (
                  <button
                    key={cell.date}
                    type="button"
                    disabled={isPast}
                    onClick={() => handleDayClick(cell.date)}
                    className={cn(
                      "flex h-14 flex-col items-center justify-center rounded-md border text-sm transition-colors sm:h-16",
                      !cell.inMonth && "opacity-35",
                      isPast && "cursor-not-allowed opacity-25",
                      isSelected
                        ? "border-brand bg-brand text-white"
                        : isCheckout
                          ? "border-brand/70 bg-brand/20 text-foreground"
                          : state === "full"
                            ? "border-brand/30 bg-brand/10 text-steel"
                            : state === "partial"
                              ? "border-amber-500/30 bg-amber-500/10 hover:border-amber-400"
                              : "border-line bg-graphite-deep/70 hover:border-emerald-400/60",
                    )}
                  >
                    <span className="font-mono text-sm leading-none">{cell.day}</span>
                    {sublabel ? (
                      <span
                        className={cn(
                          "mt-1 font-mono text-[0.625rem] leading-none",
                          isSelected
                            ? "text-white/90"
                            : state === "full"
                              ? "text-brand"
                              : state === "partial"
                                ? "text-amber-300"
                                : "text-emerald-400/80",
                        )}
                      >
                        {sublabel}
                      </span>
                    ) : !isPast && cell.inMonth ? (
                      <span
                        className={cn(
                          "mt-1.5 size-1.5 rounded-full",
                          isSelected ? "bg-white" : "bg-emerald-400/70",
                        )}
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>

            {/* Выбор времени или дат заезда/выезда */}
            <div className="mt-6 border-t pt-5">
              {isHourly ? (
                <div className="grid gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="flex items-center gap-2 text-sm font-medium">
                      <Clock className="size-4 text-brand" />
                      Время на {formatRuDate(startDate)}
                    </p>
                    {busyRangesForDay.length > 0 ? (
                      <p className="font-mono text-xs text-amber-300">
                        Занято: {busyRangesForDay.map((r) => `${r.startTime}–${r.endTime}`).join(", ")}
                      </p>
                    ) : (
                      <p className="font-mono text-xs text-emerald-400">Весь день свободен (08:00–22:00)</p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="grid gap-1.5">
                      <Label className="text-xs text-steel">Начало</Label>
                      <select
                        value={startTime}
                        onChange={(e) => {
                          setStartTime(e.target.value);
                          if (endTime <= e.target.value) {
                            const nextIdx = Math.min(TIME_OPTIONS.length - 1, TIME_OPTIONS.indexOf(e.target.value) + 2);
                            setEndTime(TIME_OPTIONS[nextIdx]);
                          }
                        }}
                        className="h-11 rounded-md border border-line-strong bg-graphite-deep/70 px-3 text-sm"
                      >
                        {TIME_OPTIONS.slice(0, -1).map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="grid gap-1.5">
                      <Label className="text-xs text-steel">Окончание</Label>
                      <select
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        className="h-11 rounded-md border border-line-strong bg-graphite-deep/70 px-3 text-sm"
                      >
                        {TIME_OPTIONS.slice(1).map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {!hourlyAvailable ? (
                    <p className="rounded-md border border-brand/40 bg-brand/10 px-3 py-2 text-xs text-brand">
                      Выбранное время пересекается с уже занятым слотом. Выберите другой интервал или день.
                    </p>
                  ) : null}
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="grid gap-1.5">
                    <Label className="text-xs text-steel">Заезд</Label>
                    <Input
                      type="date"
                      min={today}
                      value={startDate}
                      onChange={(e) => {
                        setStartDate(e.target.value);
                        if (endDate <= e.target.value) setEndDate(addDaysIso(e.target.value, 1));
                      }}
                      className={fieldClass}
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <Label className="text-xs text-steel">Выезд ({nights} ноч.)</Label>
                    <Input
                      type="date"
                      min={addDaysIso(startDate, 1)}
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className={fieldClass}
                    />
                  </div>
                  {activeOption.totalUnits > 1 ? (
                    <div className="grid gap-1.5">
                      <Label className="text-xs text-steel">Номеров (своб. {dailyMinFree})</Label>
                      <Input
                        type="number"
                        min={1}
                        max={Math.max(1, dailyMinFree)}
                        value={units}
                        onChange={(e) => setUnits(Math.max(1, Number(e.target.value) || 1))}
                        className={fieldClass}
                      />
                    </div>
                  ) : null}
                  {dailyMinFree === 0 ? (
                    <p className="rounded-md border border-brand/40 bg-brand/10 px-3 py-2 text-xs text-brand sm:col-span-3">
                      На выбранные даты свободных номеров нет — выберите другие даты.
                    </p>
                  ) : null}
                </div>
              )}
            </div>
          </div>

          {/* Правая часть: форма заявки на бронь */}
          <div className="rounded-lg border bg-graphite p-5 sm:p-6 lg:col-span-5">
            <div className="flex items-start justify-between gap-3 border-b pb-4">
              <div>
                <p className="type-eyebrow text-brand">{activeOption.title}</p>
                <p className="mt-1.5 font-mono text-lg">{activeOption.price}</p>
                {activeOption.priceNote ? <p className="text-xs text-steel">{activeOption.priceNote}</p> : null}
              </div>
              <CalendarDays className="size-5 shrink-0 text-steel" />
            </div>

            <div className="mt-4 rounded-md border bg-graphite-deep/70 p-3 font-mono text-xs">
              <span className="text-steel">Выбрано: </span>
              <span className="text-foreground">
                {isHourly
                  ? `${formatRuDate(startDate)}, ${startTime}–${endTime}`
                  : `${formatRuDate(startDate)} — ${formatRuDate(endDate)} (${nights} ноч., номеров: ${units})`}
              </span>
            </div>

            {result?.ok ? (
              <div className="mt-6 flex flex-col gap-4 rounded-lg border border-brand/40 bg-brand/10 p-6">
                <CircleCheck className="size-9 text-brand" strokeWidth={1.5} />
                <div>
                  <p className="text-lg font-medium">Заявка отправлена</p>
                  <p className="mt-1.5 text-sm text-steel">{result.message}</p>
                </div>
                <Button type="button" variant="outline" onClick={() => setResult(null)}>
                  Забронировать ещё дату
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 grid gap-4">
                <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                  <input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="grid gap-1.5">
                    <Label className="text-xs text-steel">Имя *</Label>
                    <Input
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Как к вам обращаться"
                      className={fieldClass}
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <Label className="text-xs text-steel">Телефон *</Label>
                    <Input
                      required
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+7 900 000-00-00"
                      className={fieldClass}
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="grid gap-1.5">
                    <Label className="text-xs text-steel">E-mail</Label>
                    <Input
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="mail@company.ru"
                      className={fieldClass}
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <Label className="text-xs text-steel">{isHourly ? "Кол-во гостей" : "Компания"}</Label>
                    {isHourly ? (
                      <Input
                        type="number"
                        min={1}
                        max={200}
                        value={guestsCount}
                        onChange={(e) => setGuestsCount(e.target.value)}
                        placeholder="например: 40"
                        className={fieldClass}
                      />
                    ) : (
                      <Input
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Название компании"
                        className={fieldClass}
                      />
                    )}
                  </div>
                </div>

                <div className="grid gap-1.5">
                  <Label className="text-xs text-steel">Комментарий</Label>
                  <Textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={
                      isHourly
                        ? "Формат рассадки, нужно ли аудиооборудование или кофе-брейк"
                        : "Время заезда, пожелания по размещению"
                    }
                    className="min-h-20 rounded-md border-line-strong bg-graphite-deep/70 p-3 text-sm"
                  />
                </div>

                <label className="flex cursor-pointer items-start gap-2.5 text-xs text-steel">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-0.5 size-4 shrink-0 accent-[var(--brand)]"
                  />
                  <span>
                    Даю{" "}
                    <Link href="/consent" target="_blank" className="text-foreground underline hover:text-brand">
                      согласие на обработку персональных данных
                    </Link>
                  </span>
                </label>

                {result && !result.ok ? (
                  <p className="rounded-md border border-brand/40 bg-brand/10 px-3 py-2 text-xs text-brand">
                    {result.message}
                  </p>
                ) : null}

                <Button
                  type="submit"
                  size="xl"
                  disabled={pending || (isHourly ? !hourlyAvailable : dailyMinFree === 0)}
                  className="group w-full"
                >
                  {pending ? (
                    <>
                      Отправляем… <LoaderCircle className="ml-2 size-4 animate-spin" />
                    </>
                  ) : (
                    <>
                      Отправить заявку на бронь
                      <ArrowRight
                        data-icon="inline-end"
                        className="transition-transform duration-300 group-hover:translate-x-1"
                      />
                    </>
                  )}
                </Button>
                <p className="text-center text-xs text-steel">
                  Оплата по счёту или на месте после подтверждения менеджером
                </p>
              </form>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
