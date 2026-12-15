/* Чистые утилиты для дат, слотов и расчёта занятости календаря. */

export type BookableMode = "none" | "hourly" | "daily";
export type BookingKind = "booking" | "block";
export type BookingStatus = "pending" | "confirmed" | "cancelled";

export type CalendarBookingItem = {
  id: number;
  spaceSlug: string;
  kind: BookingKind;
  status: BookingStatus;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD (для daily — дата выезда, не включительно; для hourly = startDate)
  startTime: string | null; // HH:MM
  endTime: string | null; // HH:MM
  units: number;
};

export const HOURLY_OPEN = 8;
export const HOURLY_CLOSE = 22;

export const TIME_OPTIONS: string[] = Array.from(
  { length: HOURLY_CLOSE - HOURLY_OPEN + 1 },
  (_, index) => `${String(HOURLY_OPEN + index).padStart(2, "0")}:00`,
);

export const WEEKDAYS_SHORT = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

export const MONTHS_RU = [
  "Январь",
  "Февраль",
  "Март",
  "Апрель",
  "Май",
  "Июнь",
  "Июль",
  "Август",
  "Сентябрь",
  "Октябрь",
  "Ноябрь",
  "Декабрь",
];

export function formatIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function todayIso(): string {
  return formatIsoDate(new Date());
}

export function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function compareIsoDates(a: string, b: string): number {
  return a.localeCompare(b);
}

export function diffDaysIso(start: string, end: string): number {
  const [sy, sm, sd] = start.split("-").map(Number);
  const [ey, em, ed] = end.split("-").map(Number);
  const ms = Date.UTC(ey, em - 1, ed) - Date.UTC(sy, sm - 1, sd);
  return Math.round(ms / 86_400_000);
}

export function formatRuDate(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatRuDateShort(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + (m || 0);
}

/** Пересекаются ли два временных интервала [s1, e1) и [s2, e2). */
export function timesOverlap(s1: string, e1: string, s2: string, e2: string): boolean {
  return timeToMinutes(s1) < timeToMinutes(e2) && timeToMinutes(s2) < timeToMinutes(e1);
}

/** Сетка дней месяца с началом недели в понедельник. */
export function buildMonthGrid(year: number, monthIndex: number): { date: string; day: number; inMonth: boolean }[] {
  const firstDay = new Date(Date.UTC(year, monthIndex, 1));
  const startWeekday = (firstDay.getUTCDay() + 6) % 7; // 0 = Пн .. 6 = Вс
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();

  const cells: { date: string; day: number; inMonth: boolean }[] = [];
  for (let i = startWeekday - 1; i >= 0; i--) {
    const dt = new Date(Date.UTC(year, monthIndex, -i));
    cells.push({ date: dt.toISOString().slice(0, 10), day: dt.getUTCDate(), inMonth: false });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const dt = new Date(Date.UTC(year, monthIndex, d));
    cells.push({ date: dt.toISOString().slice(0, 10), day: d, inMonth: true });
  }
  while (cells.length % 7 !== 0) {
    const offset = cells.length - startWeekday - daysInMonth + 1;
    const dt = new Date(Date.UTC(year, monthIndex + 1, offset));
    cells.push({ date: dt.toISOString().slice(0, 10), day: dt.getUTCDate(), inMonth: false });
  }
  return cells;
}

/** Сколько единиц ресурса занято в конкретную ночь/дату для daily-бронирования (ночь date -> date+1). */
export function getDailyOccupiedUnits(
  bookings: CalendarBookingItem[],
  date: string,
  ignoreBookingId?: number,
): number {
  let occupied = 0;
  for (const booking of bookings) {
    if (booking.id === ignoreBookingId) continue;
    if (booking.status !== "confirmed") continue;
    // Ночь `date` занята, если startDate <= date < endDate (или если block с endDate == startDate)
    const effectiveEnd = booking.endDate > booking.startDate ? booking.endDate : addDaysIso(booking.startDate, 1);
    if (booking.startDate <= date && date < effectiveEnd) {
      occupied += booking.units;
    }
  }
  return occupied;
}

/** Минимальное число свободных единиц на всём диапазоне [startDate, endDate). */
export function getDailyMinAvailable(
  bookings: CalendarBookingItem[],
  totalUnits: number,
  startDate: string,
  endDate: string,
  ignoreBookingId?: number,
): number {
  const nights = Math.max(1, diffDaysIso(startDate, endDate));
  let minFree = totalUnits;
  for (let i = 0; i < nights; i++) {
    const day = addDaysIso(startDate, i);
    const used = getDailyOccupiedUnits(bookings, day, ignoreBookingId);
    minFree = Math.min(minFree, Math.max(0, totalUnits - used));
  }
  return minFree;
}

/** Список занятых интервалов (confirmed) для hourly-ресурса в конкретный день. */
export function getHourlyBusyRanges(
  bookings: CalendarBookingItem[],
  date: string,
  ignoreBookingId?: number,
): { startTime: string; endTime: string; kind: BookingKind; id: number }[] {
  const ranges: { startTime: string; endTime: string; kind: BookingKind; id: number }[] = [];
  for (const booking of bookings) {
    if (booking.id === ignoreBookingId) continue;
    if (booking.status !== "confirmed") continue;
    const coversDate = booking.startDate <= date && date <= booking.endDate;
    if (!coversDate) continue;
    ranges.push({
      id: booking.id,
      kind: booking.kind,
      startTime: booking.startTime || "08:00",
      endTime: booking.endTime || "22:00",
    });
  }
  return ranges.sort((a, b) => a.startTime.localeCompare(b.startTime));
}

export function isHourlySlotFree(
  bookings: CalendarBookingItem[],
  date: string,
  startTime: string,
  endTime: string,
  ignoreBookingId?: number,
): boolean {
  if (timeToMinutes(endTime) <= timeToMinutes(startTime)) return false;
  const busy = getHourlyBusyRanges(bookings, date, ignoreBookingId);
  return !busy.some((range) => timesOverlap(startTime, endTime, range.startTime, range.endTime));
}
