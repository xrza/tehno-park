"use client";

import { useMemo, useState, useTransition } from "react";
import { Ban, CalendarDays, Check, ChevronLeft, ChevronRight, Pencil, Plus, Save, Trash2, X } from "lucide-react";

import { createAdminBookingAction, deleteBookingAction, updateBookingAction } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  addDaysIso,
  buildMonthGrid,
  formatRuDate,
  getDailyOccupiedUnits,
  getHourlyBusyRanges,
  MONTHS_RU,
  TIME_OPTIONS,
  todayIso,
  WEEKDAYS_SHORT,
  type BookingKind,
  type BookingStatus,
} from "@/lib/booking-utils";
import type { BookingRecord, SpaceRecord } from "@/lib/repository";
import { cn } from "@/lib/utils";

const STATUS_META: Record<BookingStatus, { label: string; style: string }> = {
  pending: { label: "Ожидает", style: "border-amber-500/40 bg-amber-500/15 text-amber-300" },
  confirmed: { label: "Подтверждено", style: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300" },
  cancelled: { label: "Отменено", style: "border-line-strong bg-graphite-deep text-steel" },
};

const inputClass = "h-10 rounded-md border-line-strong bg-graphite-deep/70 px-3 text-sm";

function bookingCoversDay(b: BookingRecord, isoDate: string): boolean {
  if (b.bookableMode === "daily") {
    const end = b.endDate > b.startDate ? b.endDate : addDaysIso(b.startDate, 1);
    return b.startDate <= isoDate && isoDate < end;
  }
  return b.startDate <= isoDate && isoDate <= b.endDate;
}

export function CalendarManager({
  spaces,
  bookings,
}: {
  spaces: SpaceRecord[];
  bookings: BookingRecord[];
}) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [spaceFilter, setSpaceFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<BookingStatus | "all">("all");
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [createMode, setCreateMode] = useState<BookingKind | null>(null);
  const [pending, startTransition] = useTransition();

  // Состояние формы создания брони / блокировки
  const [formSpaceSlug, setFormSpaceSlug] = useState(spaces[0]?.slug ?? "konferents-zal");
  const [formStartDate, setFormStartDate] = useState(todayIso());
  const [formEndDate, setFormEndDate] = useState(addDaysIso(todayIso(), 1));
  const [formStartTime, setFormStartTime] = useState("10:00");
  const [formEndTime, setFormEndTime] = useState("14:00");
  const [formUnits, setFormUnits] = useState("1");
  const [formName, setFormName] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formCompany, setFormCompany] = useState("");
  const [formComment, setFormComment] = useState("");
  const [formStatus, setFormStatus] = useState<BookingStatus>("confirmed");

  const activeSpace = spaces.find((s) => s.slug === formSpaceSlug) ?? spaces[0];
  const selectedSpaceObj = spaceFilter !== "all" ? spaces.find((s) => s.slug === spaceFilter) : null;

  const grid = useMemo(() => buildMonthGrid(year, month), [year, month]);
  const today = todayIso();

  const spaceBookings = useMemo(
    () => bookings.filter((b) => spaceFilter === "all" || b.spaceSlug === spaceFilter),
    [bookings, spaceFilter],
  );

  const visibleList = useMemo(() => {
    return spaceBookings.filter((b) => {
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      if (selectedDay && !bookingCoversDay(b, selectedDay)) return false;
      return true;
    });
  }, [spaceBookings, statusFilter, selectedDay]);

  const prevMonth = () => {
    if (month === 0) {
      setYear((y) => y - 1);
      setMonth(11);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (month === 11) {
      setYear((y) => y + 1);
      setMonth(0);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const openCreateForm = (kind: BookingKind) => {
    setCreateMode(kind);
    if (spaceFilter !== "all") setFormSpaceSlug(spaceFilter);
    const baseDate = selectedDay ?? todayIso();
    setFormStartDate(baseDate);
    setFormEndDate(addDaysIso(baseDate, 1));
    setFormStatus("confirmed");
    setFormName(kind === "block" ? "Закрыто администрацией" : "");
    setFormPhone("");
    setFormCompany("");
    setFormComment("");
    const targetSpace = spaces.find((s) => s.slug === (spaceFilter !== "all" ? spaceFilter : formSpaceSlug));
    setFormUnits(kind === "block" && targetSpace ? String(targetSpace.totalUnits) : "1");
  };

  const handleCreate = (event: React.FormEvent) => {
    event.preventDefault();
    if (!createMode || !activeSpace) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await createAdminBookingAction({
        spaceSlug: activeSpace.slug,
        kind: createMode,
        status: formStatus,
        startDate: formStartDate,
        endDate: activeSpace.bookableMode === "hourly" ? formStartDate : formEndDate,
        startTime: activeSpace.bookableMode === "hourly" ? formStartTime : undefined,
        endTime: activeSpace.bookableMode === "hourly" ? formEndTime : undefined,
        units: activeSpace.bookableMode === "daily" ? Number(formUnits) : 1,
        customerName: formName,
        customerPhone: formPhone,
        company: formCompany,
        adminComment: formComment,
      });
      if (res.ok) {
        setFeedback({ type: "ok", text: res.message ?? "Сохранено в календаре" });
        setCreateMode(null);
      } else {
        setFeedback({ type: "err", text: res.error });
      }
    });
  };

  return (
    <div className="grid gap-6">
      {/* Фильтр по объекту и действия */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSpaceFilter("all")}
            className={cn(
              "h-9 rounded-md border px-3 text-sm transition-colors",
              spaceFilter === "all" ? "border-brand bg-brand text-white" : "border-line-strong text-steel hover:text-foreground",
            )}
          >
            Все объекты
          </button>
          {spaces.map((space) => (
            <button
              key={space.slug}
              type="button"
              onClick={() => setSpaceFilter(space.slug)}
              className={cn(
                "h-9 rounded-md border px-3 text-sm transition-colors",
                spaceFilter === space.slug ? "border-brand bg-brand text-white" : "border-line-strong text-steel hover:text-foreground",
              )}
            >
              {space.title}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={() => openCreateForm("booking")}>
            <Plus className="mr-1.5 size-4" /> Добавить бронь
          </Button>
          <Button type="button" variant="outline" onClick={() => openCreateForm("block")}>
            <Ban className="mr-1.5 size-4 text-brand" /> Закрыть даты
          </Button>
        </div>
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

      {/* Форма ручного добавления брони или блокировки */}
      {createMode && activeSpace ? (
        <form onSubmit={handleCreate} className="rounded-lg border border-brand/40 bg-graphite p-5">
          <div className="flex items-center justify-between border-b pb-3">
            <h2 className="text-lg font-medium">
              {createMode === "block" ? "Закрыть даты (блокировка)" : "Новое бронирование"}
            </h2>
            <Button type="button" variant="ghost" size="icon" onClick={() => setCreateMode(null)}>
              <X className="size-4" />
            </Button>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="grid gap-1.5">
              <Label className="text-xs text-steel">Объект</Label>
              <select
                value={formSpaceSlug}
                onChange={(e) => setFormSpaceSlug(e.target.value)}
                className="h-10 rounded-md border border-line-strong bg-graphite-deep/70 px-3 text-sm"
              >
                {spaces.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-1.5">
              <Label className="text-xs text-steel">
                {activeSpace.bookableMode === "hourly" ? "Дата" : "Дата заезда / начала"}
              </Label>
              <Input
                type="date"
                value={formStartDate}
                onChange={(e) => {
                  setFormStartDate(e.target.value);
                  if (formEndDate <= e.target.value) setFormEndDate(addDaysIso(e.target.value, 1));
                }}
                required
                className={inputClass}
              />
            </div>

            {activeSpace.bookableMode === "hourly" ? (
              <>
                <div className="grid gap-1.5">
                  <Label className="text-xs text-steel">Время начала</Label>
                  <select
                    value={formStartTime}
                    onChange={(e) => setFormStartTime(e.target.value)}
                    className="h-10 rounded-md border border-line-strong bg-graphite-deep/70 px-3 text-sm"
                  >
                    {TIME_OPTIONS.slice(0, -1).map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid gap-1.5">
                  <Label className="text-xs text-steel">Время окончания</Label>
                  <select
                    value={formEndTime}
                    onChange={(e) => setFormEndTime(e.target.value)}
                    className="h-10 rounded-md border border-line-strong bg-graphite-deep/70 px-3 text-sm"
                  >
                    {TIME_OPTIONS.slice(1).map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            ) : (
              <>
                <div className="grid gap-1.5">
                  <Label className="text-xs text-steel">Дата выезда / окончания</Label>
                  <Input
                    type="date"
                    min={addDaysIso(formStartDate, 1)}
                    value={formEndDate}
                    onChange={(e) => setFormEndDate(e.target.value)}
                    required
                    className={inputClass}
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label className="text-xs text-steel">Номеров (макс. {activeSpace.totalUnits})</Label>
                  <Input
                    type="number"
                    min={1}
                    max={activeSpace.totalUnits}
                    value={formUnits}
                    onChange={(e) => setFormUnits(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </>
            )}

            <div className="grid gap-1.5">
              <Label className="text-xs text-steel">
                {createMode === "block" ? "Причина блокировки" : "Имя клиента *"}
              </Label>
              <Input
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder={createMode === "block" ? "Ремонт / внутреннее событие" : "Иван Иванов"}
                required
                className={inputClass}
              />
            </div>

            {createMode === "booking" ? (
              <>
                <div className="grid gap-1.5">
                  <Label className="text-xs text-steel">Телефон</Label>
                  <Input value={formPhone} onChange={(e) => setFormPhone(e.target.value)} placeholder="+7 900 000-00-00" className={inputClass} />
                </div>
                <div className="grid gap-1.5">
                  <Label className="text-xs text-steel">Компания</Label>
                  <Input value={formCompany} onChange={(e) => setFormCompany(e.target.value)} placeholder="ООО ..." className={inputClass} />
                </div>
              </>
            ) : null}

            <div className="grid gap-1.5">
              <Label className="text-xs text-steel">Статус</Label>
              <select
                value={formStatus}
                onChange={(e) => setFormStatus(e.target.value as BookingStatus)}
                className="h-10 rounded-md border border-line-strong bg-graphite-deep/70 px-3 text-sm"
              >
                <option value="confirmed">Подтверждено (занимает слот)</option>
                <option value="pending">Ожидает подтверждения</option>
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Input
              value={formComment}
              onChange={(e) => setFormComment(e.target.value)}
              placeholder="Комментарий менеджера"
              className={cn(inputClass, "flex-1")}
            />
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => setCreateMode(null)}>
                Отмена
              </Button>
              <Button type="submit" disabled={pending}>
                <Save className="mr-1.5 size-4" /> Сохранить
              </Button>
            </div>
          </div>
        </form>
      ) : null}

      {/* Месячный календарь */}
      <div className="rounded-lg border bg-graphite p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="icon-sm" onClick={prevMonth} aria-label="Предыдущий месяц">
              <ChevronLeft className="size-4" />
            </Button>
            <h2 className="min-w-44 text-center text-lg font-medium">
              {MONTHS_RU[month]} {year}
            </h2>
            <Button type="button" variant="outline" size="icon-sm" onClick={nextMonth} aria-label="Следующий месяц">
              <ChevronRight className="size-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                const d = new Date();
                setYear(d.getFullYear());
                setMonth(d.getMonth());
                setSelectedDay(todayIso());
              }}
            >
              Сегодня
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-steel">
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-emerald-400" /> Подтверждено
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-amber-400" /> Ожидает
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-brand" /> Закрыто
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-1 text-center font-mono text-xs text-steel">
          {WEEKDAYS_SHORT.map((day) => (
            <div key={day} className="py-2">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {grid.map((cell) => {
            const dayBookings = spaceBookings.filter((b) => b.status !== "cancelled" && bookingCoversDay(b, cell.date));
            const confirmed = dayBookings.filter((b) => b.status === "confirmed" && b.kind === "booking");
            const blocks = dayBookings.filter((b) => b.status === "confirmed" && b.kind === "block");
            const pendingCount = dayBookings.filter((b) => b.status === "pending").length;
            const isSelected = selectedDay === cell.date;

            let unitHint: string | null = null;
            if (selectedSpaceObj?.bookableMode === "daily") {
              const used = getDailyOccupiedUnits(spaceBookings, cell.date);
              const free = Math.max(0, selectedSpaceObj.totalUnits - used);
              unitHint = free === 0 ? "мест нет" : `св. ${free}/${selectedSpaceObj.totalUnits}`;
            } else if (selectedSpaceObj?.bookableMode === "hourly") {
              const busy = getHourlyBusyRanges(spaceBookings, cell.date);
              if (busy.length > 0) unitHint = `${busy.length} слот.`;
            }

            return (
              <button
                key={cell.date}
                type="button"
                onClick={() => setSelectedDay(isSelected ? null : cell.date)}
                className={cn(
                  "flex min-h-20 flex-col items-start justify-between rounded-md border p-2 text-left transition-colors",
                  cell.inMonth ? "bg-graphite-deep/70" : "bg-graphite-deep/25 opacity-45",
                  isSelected
                    ? "border-brand ring-1 ring-brand"
                    : cell.date === today
                      ? "border-white/35"
                      : "border-line hover:border-line-strong",
                )}
              >
                <span className={cn("font-mono text-xs", cell.date === today && "font-semibold text-brand")}>
                  {cell.day}
                </span>

                <div className="flex w-full flex-col gap-1">
                  {unitHint ? <span className="truncate font-mono text-[0.65rem] text-steel">{unitHint}</span> : null}
                  <div className="flex flex-wrap gap-1">
                    {confirmed.length > 0 ? (
                      <span className="rounded-sm bg-emerald-500/20 px-1 font-mono text-[0.65rem] text-emerald-300">
                        {confirmed.length}
                      </span>
                    ) : null}
                    {pendingCount > 0 ? (
                      <span className="rounded-sm bg-amber-500/20 px-1 font-mono text-[0.65rem] text-amber-300">
                        +{pendingCount}
                      </span>
                    ) : null}
                    {blocks.length > 0 ? (
                      <span className="rounded-sm bg-brand/25 px-1 font-mono text-[0.65rem] text-brand">
                        блок
                      </span>
                    ) : null}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Список броней и заявок */}
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ["all", `Все (${spaceBookings.length})`],
                ["pending", `Ожидают (${spaceBookings.filter((b) => b.status === "pending").length})`],
                ["confirmed", `Подтверждены (${spaceBookings.filter((b) => b.status === "confirmed").length})`],
                ["cancelled", `Отменены (${spaceBookings.filter((b) => b.status === "cancelled").length})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(key)}
                className={cn(
                  "h-9 rounded-md border px-3 text-sm transition-colors",
                  statusFilter === key ? "border-brand bg-brand text-white" : "border-line-strong text-steel hover:text-foreground",
                )}
              >
                {label}
              </button>
            ))}
          </div>

          {selectedDay ? (
            <button
              type="button"
              onClick={() => setSelectedDay(null)}
              className="inline-flex items-center gap-1.5 rounded-md border border-brand/40 bg-brand/10 px-3 py-1.5 text-xs text-brand"
            >
              <CalendarDays className="size-3.5" />
              Фильтр по дате: {formatRuDate(selectedDay)}
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>

        {visibleList.length === 0 ? (
          <div className="rounded-lg border border-dashed border-line-strong p-10 text-center text-sm text-steel">
            {selectedDay
              ? `На ${formatRuDate(selectedDay)} бронирований не найдено.`
              : "Бронирований с выбранным фильтром пока нет."}
          </div>
        ) : (
          <div className="grid gap-3">
            {visibleList.map((booking) => (
              <BookingRow key={booking.id} booking={booking} onFeedback={setFeedback} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function BookingRow({
  booking,
  onFeedback,
}: {
  booking: BookingRecord;
  onFeedback: (fb: { type: "ok" | "err"; text: string } | null) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [pending, startTransition] = useTransition();

  const [status, setStatus] = useState<BookingStatus>(booking.status);
  const [startDate, setStartDate] = useState(booking.startDate);
  const [endDate, setEndDate] = useState(booking.endDate);
  const [startTime, setStartTime] = useState(booking.startTime ?? "10:00");
  const [endTime, setEndTime] = useState(booking.endTime ?? "14:00");
  const [units, setUnits] = useState(String(booking.units));
  const [adminComment, setAdminComment] = useState(booking.adminComment);

  const quickStatus = (nextStatus: BookingStatus) => {
    onFeedback(null);
    startTransition(async () => {
      const res = await updateBookingAction({
        id: booking.id,
        status: nextStatus,
        startDate: booking.startDate,
        endDate: booking.endDate,
        startTime: booking.startTime,
        endTime: booking.endTime,
        units: booking.units,
        adminComment: booking.adminComment,
      });
      if (res.ok) {
        setStatus(nextStatus);
        onFeedback({
          type: "ok",
          text: nextStatus === "confirmed" ? `Бронь #${booking.id} подтверждена` : `Бронь #${booking.id} отменена`,
        });
      } else {
        onFeedback({ type: "err", text: res.error });
      }
    });
  };

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    onFeedback(null);
    startTransition(async () => {
      const res = await updateBookingAction({
        id: booking.id,
        status,
        startDate,
        endDate: booking.bookableMode === "hourly" ? startDate : endDate,
        startTime: booking.bookableMode === "hourly" ? startTime : null,
        endTime: booking.bookableMode === "hourly" ? endTime : null,
        units: Number(units) || 1,
        adminComment,
      });
      if (res.ok) {
        setEditing(false);
        onFeedback({ type: "ok", text: `Запись #${booking.id} обновлена` });
      } else {
        onFeedback({ type: "err", text: res.error });
      }
    });
  };

  const handleDelete = () => {
    if (!confirm(`Удалить запись #${booking.id} (${booking.spaceTitle})?`)) return;
    onFeedback(null);
    startTransition(async () => {
      const res = await deleteBookingAction(booking.id);
      if (res.ok) onFeedback({ type: "ok", text: "Запись удалена" });
      else onFeedback({ type: "err", text: res.error });
    });
  };

  return (
    <article className="rounded-lg border bg-graphite p-4">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <span className="text-steel">#{booking.id}</span>
            <span className="rounded-sm bg-graphite-deep px-2 py-0.5 text-foreground">{booking.spaceTitle}</span>
            {booking.kind === "block" ? (
              <span className="rounded-sm bg-brand/20 px-2 py-0.5 text-brand">Блокировка дат</span>
            ) : null}
            <span className={cn("rounded-sm border px-2 py-0.5", STATUS_META[booking.status].style)}>
              {STATUS_META[booking.status].label}
            </span>
          </div>

          <p className="mt-2 font-mono text-sm text-foreground">
            {booking.bookableMode === "hourly"
              ? `${formatRuDate(booking.startDate)}, ${booking.startTime}–${booking.endTime}`
              : `${formatRuDate(booking.startDate)} — ${formatRuDate(booking.endDate)} · номеров: ${booking.units}`}
            {booking.guestsCount ? <span className="ml-2 text-steel">· гостей: {booking.guestsCount}</span> : null}
          </p>

          <p className="mt-1 text-sm font-medium">
            {booking.customerName}
            {booking.company ? <span className="ml-2 font-normal text-steel">({booking.company})</span> : null}
            {booking.customerPhone ? (
              <a href={`tel:${booking.customerPhone}`} className="ml-3 font-mono text-brand hover:underline">
                {booking.customerPhone}
              </a>
            ) : null}
          </p>

          {booking.notes ? <p className="mt-1 text-xs text-steel">Комментарий клиента: {booking.notes}</p> : null}
          {booking.adminComment ? <p className="mt-1 text-xs text-amber-300/90">Заметка: {booking.adminComment}</p> : null}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {booking.status === "pending" ? (
            <Button type="button" size="sm" disabled={pending} onClick={() => quickStatus("confirmed")}>
              <Check className="mr-1 size-3.5" /> Подтвердить
            </Button>
          ) : null}
          {booking.status !== "cancelled" ? (
            <Button type="button" variant="outline" size="sm" disabled={pending} onClick={() => quickStatus("cancelled")}>
              Отменить
            </Button>
          ) : null}
          <Button type="button" variant="outline" size="icon-sm" onClick={() => setEditing((v) => !v)} aria-label="Изменить">
            <Pencil className="size-3.5" />
          </Button>
          <Button type="button" variant="outline" size="icon-sm" disabled={pending} onClick={handleDelete} aria-label="Удалить">
            <Trash2 className="size-3.5 text-brand" />
          </Button>
        </div>
      </div>

      {editing ? (
        <form onSubmit={handleSave} className="mt-4 grid gap-3 border-t pt-4 sm:grid-cols-2 lg:grid-cols-5">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as BookingStatus)}
            className="h-10 rounded-md border border-line-strong bg-graphite-deep/70 px-3 text-sm"
          >
            <option value="pending">Ожидает</option>
            <option value="confirmed">Подтверждено</option>
            <option value="cancelled">Отменено</option>
          </select>

          <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={inputClass} />

          {booking.bookableMode === "hourly" ? (
            <>
              <select
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="h-10 rounded-md border border-line-strong bg-graphite-deep/70 px-3 text-sm"
              >
                {TIME_OPTIONS.slice(0, -1).map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <select
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="h-10 rounded-md border border-line-strong bg-graphite-deep/70 px-3 text-sm"
              >
                {TIME_OPTIONS.slice(1).map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </>
          ) : (
            <>
              <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className={inputClass} />
              <Input type="number" min={1} max={20} value={units} onChange={(e) => setUnits(e.target.value)} className={inputClass} />
            </>
          )}

          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={pending} className="flex-1">
              <Save className="mr-1.5 size-3.5" /> Сохранить
            </Button>
          </div>

          <Input
            value={adminComment}
            onChange={(e) => setAdminComment(e.target.value)}
            placeholder="Комментарий менеджера"
            className={cn(inputClass, "sm:col-span-2 lg:col-span-5")}
          />
        </form>
      ) : null}
    </article>
  );
}
