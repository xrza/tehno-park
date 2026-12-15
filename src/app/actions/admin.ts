"use server";

import { revalidatePath } from "next/cache";

import type { NewsItem } from "@/data/news";
import { checkActionAccess } from "@/lib/auth";
import { addDaysIso, type BookableMode, type BookingKind, type BookingStatus } from "@/lib/booking-utils";
import {
  checkBookingAvailability,
  createBooking,
  createNews,
  createUser,
  deleteBooking,
  deleteLead,
  deleteNews,
  deleteUser,
  getBookingById,
  getSpaceBySlug,
  getUserByEmail,
  toggleSpaceAvailable,
  updateBooking,
  updateLead,
  updateNews,
  updateSpace,
  updateUser,
  type LeadStatus,
} from "@/lib/repository";
import type { UserRole } from "@/lib/roles";

export type ActionResult = { ok: true; message?: string; id?: number } | { ok: false; error: string };

/* ============================================================================
 * USERS (только admin)
 * ============================================================================ */

export async function createUserAction(input: {
  email: string;
  name: string;
  role: UserRole;
  password: string;
}): Promise<ActionResult> {
  const access = await checkActionAccess("users");
  if ("error" in access) return { ok: false, error: access.error };

  const email = input.email.trim().toLowerCase();
  const name = input.name.trim();
  if (!email.includes("@")) return { ok: false, error: "Укажите корректный e-mail" };
  if (name.length < 2) return { ok: false, error: "Укажите имя сотрудника" };
  if (input.password.length < 6) return { ok: false, error: "Пароль должен быть не короче 6 символов" };
  if (getUserByEmail(email)) return { ok: false, error: "Сотрудник с таким e-mail уже существует" };

  const created = createUser({ email, name, role: input.role, password: input.password });
  revalidatePath("/admin/users");
  revalidatePath("/admin");
  return { ok: true, id: created.id, message: "Сотрудник добавлен" };
}

export async function updateUserAction(input: {
  id: number;
  name: string;
  role: UserRole;
  active: boolean;
  password?: string;
}): Promise<ActionResult> {
  const access = await checkActionAccess("users");
  if ("error" in access) return { ok: false, error: access.error };

  if (input.id === access.user.id && (!input.active || input.role !== "admin")) {
    return { ok: false, error: "Нельзя отключить свою учётную запись или снять с себя роль администратора" };
  }
  if (input.name.trim().length < 2) return { ok: false, error: "Укажите имя сотрудника" };
  if (input.password && input.password.trim().length > 0 && input.password.length < 6) {
    return { ok: false, error: "Новый пароль должен быть не короче 6 символов" };
  }

  updateUser(input.id, {
    name: input.name,
    role: input.role,
    active: input.active,
    password: input.password?.trim() || undefined,
  });
  revalidatePath("/admin/users");
  revalidatePath("/admin");
  return { ok: true, message: "Данные сотрудника обновлены" };
}

export async function deleteUserAction(id: number): Promise<ActionResult> {
  const access = await checkActionAccess("users");
  if ("error" in access) return { ok: false, error: access.error };

  if (id === access.user.id) return { ok: false, error: "Нельзя удалить текущую учётную запись" };
  deleteUser(id);
  revalidatePath("/admin/users");
  revalidatePath("/admin");
  return { ok: true, message: "Сотрудник удалён" };
}

/* ============================================================================
 * SPACES & TARIFFS (admin, manager)
 * ============================================================================ */

export async function updateSpaceAction(input: {
  slug: string;
  title: string;
  floor: number;
  area: number;
  ceiling: string;
  price: string;
  priceNote: string;
  available: boolean;
  totalUnits: number;
  bookableMode: BookableMode;
  description: string;
  featuresText: string;
}): Promise<ActionResult> {
  const access = await checkActionAccess("spaces");
  if ("error" in access) return { ok: false, error: access.error };

  if (!input.title.trim()) return { ok: false, error: "Укажите название помещения" };
  if (!input.price.trim()) return { ok: false, error: "Укажите ставку или «по запросу»" };

  const features = input.featuresText
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const updated = updateSpace(input.slug, {
    title: input.title.trim(),
    floor: Number(input.floor) || 1,
    area: Math.max(1, Number(input.area) || 1),
    ceiling: input.ceiling.trim() || "2,7 м",
    price: input.price.trim(),
    priceNote: input.priceNote.trim(),
    available: input.available,
    totalUnits: Math.max(1, Number(input.totalUnits) || 1),
    bookableMode: input.bookableMode,
    description: input.description.trim(),
    features,
  });

  if (!updated) return { ok: false, error: "Помещение не найдено" };

  revalidatePath("/");
  revalidatePath("/spaces");
  revalidatePath(`/spaces/${input.slug}`);
  revalidatePath("/conference");
  revalidatePath("/admin");
  revalidatePath("/admin/spaces");
  revalidatePath("/admin/calendar");
  return { ok: true, message: "Тариф и параметры сохранены" };
}

export async function toggleSpaceAvailableAction(slug: string, available: boolean): Promise<ActionResult> {
  const access = await checkActionAccess("spaces");
  if ("error" in access) return { ok: false, error: access.error };

  toggleSpaceAvailable(slug, available);
  revalidatePath("/");
  revalidatePath("/spaces");
  revalidatePath(`/spaces/${slug}`);
  revalidatePath("/admin");
  revalidatePath("/admin/spaces");
  return { ok: true, message: available ? "Помещение отмечено как свободное" : "Помещение отмечено как занятое" };
}

/* ============================================================================
 * NEWS (admin, editor)
 * ============================================================================ */

export async function saveNewsAction(input: {
  id?: number;
  title: string;
  slug?: string;
  date: string;
  category: NewsItem["category"];
  excerpt: string;
  image: string;
  bodyText: string;
  published: boolean;
}): Promise<ActionResult> {
  const access = await checkActionAccess("news");
  if ("error" in access) return { ok: false, error: access.error };

  const title = input.title.trim();
  const excerpt = input.excerpt.trim();
  const body = input.bodyText
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (title.length < 3) return { ok: false, error: "Укажите заголовок новости" };
  if (excerpt.length < 5) return { ok: false, error: "Укажите краткое описание (анонс)" };
  if (body.length === 0) return { ok: false, error: "Добавьте текст новости" };

  const image = input.image.trim() || "/images/news-1.jpg";
  const date = /^\d{4}-\d{2}-\d{2}$/.test(input.date) ? input.date : new Date().toISOString().slice(0, 10);

  if (input.id) {
    const updated = updateNews(input.id, {
      title,
      slug: input.slug,
      date,
      category: input.category,
      excerpt,
      image,
      body,
      published: input.published,
    });
    if (!updated) return { ok: false, error: "Новость не найдена" };
    revalidatePath("/");
    revalidatePath("/news");
    revalidatePath(`/news/${updated.slug}`);
    revalidatePath("/admin");
    revalidatePath("/admin/news");
    return { ok: true, id: updated.id, message: "Новость обновлена" };
  }

  const created = createNews({
    title,
    slug: input.slug,
    date,
    category: input.category,
    excerpt,
    image,
    body,
    published: input.published,
    authorId: access.user.id,
  });
  revalidatePath("/");
  revalidatePath("/news");
  revalidatePath(`/news/${created.slug}`);
  revalidatePath("/admin");
  revalidatePath("/admin/news");
  return { ok: true, id: created.id, message: input.published ? "Новость опубликована" : "Черновик сохранён" };
}

export async function deleteNewsAction(id: number): Promise<ActionResult> {
  const access = await checkActionAccess("news");
  if ("error" in access) return { ok: false, error: access.error };

  deleteNews(id);
  revalidatePath("/");
  revalidatePath("/news");
  revalidatePath("/admin");
  revalidatePath("/admin/news");
  return { ok: true, message: "Новость удалена" };
}

/* ============================================================================
 * LEADS (admin, manager)
 * ============================================================================ */

export async function updateLeadAction(id: number, status: LeadStatus, managerNote: string): Promise<ActionResult> {
  const access = await checkActionAccess("leads");
  if ("error" in access) return { ok: false, error: access.error };

  updateLead(id, status, managerNote.trim());
  revalidatePath("/admin");
  revalidatePath("/admin/leads");
  return { ok: true, message: "Заявка обновлена" };
}

export async function deleteLeadAction(id: number): Promise<ActionResult> {
  const access = await checkActionAccess("leads");
  if ("error" in access) return { ok: false, error: access.error };

  deleteLead(id);
  revalidatePath("/admin");
  revalidatePath("/admin/leads");
  return { ok: true, message: "Заявка удалена" };
}

/* ============================================================================
 * CALENDAR BOOKINGS (admin, manager)
 * ============================================================================ */

export async function createAdminBookingAction(input: {
  spaceSlug: string;
  kind: BookingKind;
  status: BookingStatus;
  startDate: string;
  endDate: string;
  startTime?: string;
  endTime?: string;
  units?: number;
  guestsCount?: number;
  customerName: string;
  customerPhone?: string;
  customerEmail?: string;
  company?: string;
  notes?: string;
  adminComment?: string;
}): Promise<ActionResult> {
  const access = await checkActionAccess("calendar");
  if ("error" in access) return { ok: false, error: access.error };

  const space = getSpaceBySlug(input.spaceSlug);
  if (!space) return { ok: false, error: "Помещение не найдено" };

  const startDate = input.startDate.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) return { ok: false, error: "Укажите дату начала" };

  let endDate = input.endDate.trim() || startDate;
  let startTime: string | null = null;
  let endTime: string | null = null;
  let units = Math.max(1, Math.min(space.totalUnits, Number(input.units) || 1));

  if (space.bookableMode === "hourly") {
    endDate = startDate;
    startTime = input.startTime?.trim() || "09:00";
    endTime = input.endTime?.trim() || "18:00";
    units = 1;
  } else {
    if (endDate <= startDate) endDate = addDaysIso(startDate, 1);
    if (input.kind === "block" && !input.units) units = space.totalUnits;
  }

  if (input.status === "confirmed") {
    const avail = checkBookingAvailability({
      spaceSlug: space.slug,
      startDate,
      endDate,
      startTime,
      endTime,
      units,
    });
    if (!avail.ok) return { ok: false, error: avail.reason };
  }

  const label =
    input.customerName.trim() || (input.kind === "block" ? "Техническая блокировка" : "Ручная бронь");

  const created = createBooking({
    spaceSlug: space.slug,
    kind: input.kind,
    status: input.status,
    startDate,
    endDate,
    startTime,
    endTime,
    units,
    guestsCount: input.guestsCount && input.guestsCount > 0 ? input.guestsCount : null,
    customerName: label,
    customerPhone: input.customerPhone?.trim() ?? "",
    customerEmail: input.customerEmail?.trim() ?? "",
    company: input.company?.trim() ?? "",
    notes: input.notes?.trim() ?? "",
    adminComment: input.adminComment?.trim() ?? "",
    createdBy: access.user.id,
  });

  revalidatePath("/conference");
  revalidatePath(`/spaces/${space.slug}`);
  revalidatePath("/admin");
  revalidatePath("/admin/calendar");
  return { ok: true, id: created.id, message: input.kind === "block" ? "Даты закрыты" : "Бронирование добавлено" };
}

export async function updateBookingAction(input: {
  id: number;
  status: BookingStatus;
  startDate: string;
  endDate: string;
  startTime?: string | null;
  endTime?: string | null;
  units: number;
  adminComment: string;
}): Promise<ActionResult> {
  const access = await checkActionAccess("calendar");
  if ("error" in access) return { ok: false, error: access.error };

  const existing = getBookingById(input.id);
  if (!existing) return { ok: false, error: "Бронирование не найдено" };

  const startDate = input.startDate.trim();
  const endDate =
    existing.bookableMode === "hourly"
      ? startDate
      : input.endDate.trim() > startDate
        ? input.endDate.trim()
        : addDaysIso(startDate, 1);
  const startTime = existing.bookableMode === "hourly" ? input.startTime || "09:00" : null;
  const endTime = existing.bookableMode === "hourly" ? input.endTime || "18:00" : null;

  if (input.status === "confirmed") {
    const avail = checkBookingAvailability({
      spaceSlug: existing.spaceSlug,
      startDate,
      endDate,
      startTime,
      endTime,
      units: Math.max(1, input.units),
      ignoreBookingId: existing.id,
    });
    if (!avail.ok) return { ok: false, error: avail.reason };
  }

  updateBooking(existing.id, {
    status: input.status,
    startDate,
    endDate,
    startTime,
    endTime,
    units: Math.max(1, input.units),
    adminComment: input.adminComment.trim(),
  });

  revalidatePath("/conference");
  revalidatePath(`/spaces/${existing.spaceSlug}`);
  revalidatePath("/admin");
  revalidatePath("/admin/calendar");
  return { ok: true, message: "Бронирование обновлено" };
}

export async function deleteBookingAction(id: number): Promise<ActionResult> {
  const access = await checkActionAccess("calendar");
  if ("error" in access) return { ok: false, error: access.error };

  const existing = getBookingById(id);
  deleteBooking(id);
  revalidatePath("/conference");
  if (existing) revalidatePath(`/spaces/${existing.spaceSlug}`);
  revalidatePath("/admin");
  revalidatePath("/admin/calendar");
  return { ok: true, message: "Запись удалена" };
}
