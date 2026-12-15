"use server";

import { revalidatePath } from "next/cache";

import { addDaysIso, formatRuDate } from "@/lib/booking-utils";
import { notifyLead } from "@/lib/notify";
import { checkBookingAvailability, createBooking, getSpaceBySlug } from "@/lib/repository";

export type BookingSubmitResult = {
  ok: boolean;
  message: string;
  bookingId?: number;
};

export async function submitPublicBookingAction(input: {
  spaceSlug: string;
  startDate: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  units?: number;
  guestsCount?: number;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  company?: string;
  notes?: string;
  consent: boolean;
  honeypot?: string;
}): Promise<BookingSubmitResult> {
  if (input.honeypot?.trim()) {
    return { ok: true, message: "Заявка на бронирование отправлена. Менеджер свяжется с вами для подтверждения." };
  }

  const space = getSpaceBySlug(input.spaceSlug);
  if (!space || space.bookableMode === "none") {
    return { ok: false, message: "Это помещение сейчас нельзя забронировать через календарь." };
  }

  const name = input.customerName.trim();
  const phone = input.customerPhone.trim();
  if (name.length < 2) return { ok: false, message: "Укажите, как к вам обращаться." };
  if (phone.replace(/\D/g, "").length < 10) return { ok: false, message: "Проверьте номер телефона." };
  if (!input.consent) return { ok: false, message: "Нужно согласие на обработку персональных данных." };

  const startDate = input.startDate.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) {
    return { ok: false, message: "Выберите корректную дату." };
  }

  let endDate = startDate;
  let startTime: string | null = null;
  let endTime: string | null = null;
  const units = space.bookableMode === "daily" ? Math.max(1, Math.min(space.totalUnits, Number(input.units) || 1)) : 1;

  if (space.bookableMode === "hourly") {
    startTime = input.startTime?.trim() || "";
    endTime = input.endTime?.trim() || "";
    if (!/^\d{2}:\d{2}$/.test(startTime) || !/^\d{2}:\d{2}$/.test(endTime) || startTime >= endTime) {
      return { ok: false, message: "Укажите корректный интервал времени (начало раньше окончания)." };
    }
  } else {
    endDate = input.endDate?.trim() || addDaysIso(startDate, 1);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(endDate) || endDate <= startDate) {
      return { ok: false, message: "Дата выезда должна быть позже даты заезда." };
    }
  }

  const avail = checkBookingAvailability({
    spaceSlug: space.slug,
    startDate,
    endDate,
    startTime,
    endTime,
    units,
  });
  if (!avail.ok) {
    return { ok: false, message: avail.reason };
  }

  const created = createBooking({
    spaceSlug: space.slug,
    kind: "booking",
    status: "pending",
    startDate,
    endDate,
    startTime,
    endTime,
    units,
    guestsCount: input.guestsCount && input.guestsCount > 0 ? input.guestsCount : null,
    customerName: name,
    customerPhone: phone,
    customerEmail: input.customerEmail?.trim() ?? "",
    company: input.company?.trim() ?? "",
    notes: input.notes?.trim() ?? "",
  });

  const periodText =
    space.bookableMode === "hourly"
      ? `${formatRuDate(startDate)}, ${startTime}–${endTime}`
      : `${formatRuDate(startDate)} — ${formatRuDate(endDate)} (номеров: ${units})`;

  await notifyLead({
    topic: space.type === "hotel" ? "hotel" : "conference",
    name,
    phone,
    email: input.customerEmail?.trim() ?? "",
    company: input.company?.trim() ?? "",
    message: `Заявка на бронирование #${created.id}: ${space.title} · ${periodText}${
      input.guestsCount ? ` · гостей: ${input.guestsCount}` : ""
    }${input.notes?.trim() ? `\nКомментарий: ${input.notes.trim()}` : ""}`,
    page: `/spaces/${space.slug}`,
  }).catch(() => {});

  revalidatePath("/admin");
  revalidatePath("/admin/calendar");

  return {
    ok: true,
    bookingId: created.id,
    message: `Заявка №${created.id} принята (${periodText}). Менеджер подтвердит бронь в ближайшее время.`,
  };
}
