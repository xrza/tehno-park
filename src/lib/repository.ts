import "server-only";

import type { NewsItem } from "@/data/news";
import type { Space, SpacePart, SpaceType } from "@/data/spaces";
import {
  addDaysIso,
  getDailyMinAvailable,
  isHourlySlotFree,
  type BookableMode,
  type BookingKind,
  type BookingStatus,
  type CalendarBookingItem,
} from "@/lib/booking-utils";
import { getDb } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import type { UserRole } from "@/lib/roles";
import { slugify } from "@/lib/slugify";

/* ============================================================================
 * SPACES
 * ============================================================================ */

export type SpaceRecord = Space & {
  id: number;
  priceNote: string;
  totalUnits: number;
  bookableMode: BookableMode;
  sortOrder: number;
  updatedAt: string;
};

function mapSpaceRow(row: Record<string, unknown>): SpaceRecord {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    title: String(row.title),
    type: row.type as SpaceType,
    floor: Number(row.floor),
    area: Number(row.area),
    ceiling: String(row.ceiling),
    price: String(row.price),
    priceNote: String(row.price_note ?? ""),
    available: Boolean(row.available),
    totalUnits: Number(row.total_units ?? 1),
    bookableMode: (row.bookable_mode as BookableMode) ?? "none",
    description: String(row.description),
    features: JSON.parse(String(row.features_json || "[]")) as string[],
    images: JSON.parse(String(row.images_json || "[]")) as string[],
    parts: row.parts_json ? (JSON.parse(String(row.parts_json)) as SpacePart[]) : undefined,
    sortOrder: Number(row.sort_order ?? 0),
    updatedAt: String(row.updated_at ?? ""),
  };
}

export function listSpaces(): SpaceRecord[] {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM spaces ORDER BY sort_order ASC, id ASC").all();
  return rows.map(mapSpaceRow);
}

export function listBookableSpaces(): SpaceRecord[] {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM spaces WHERE bookable_mode != 'none' ORDER BY sort_order ASC, id ASC").all();
  return rows.map(mapSpaceRow);
}

export function getSpaceBySlug(slug: string): SpaceRecord | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM spaces WHERE slug = ?").get(slug);
  return row ? mapSpaceRow(row) : null;
}

export function updateSpace(
  slug: string,
  input: {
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
    features: string[];
  },
): SpaceRecord | null {
  const db = getDb();
  db.prepare(
    `
    UPDATE spaces SET
      title = ?,
      floor = ?,
      area = ?,
      ceiling = ?,
      price = ?,
      price_note = ?,
      available = ?,
      total_units = ?,
      bookable_mode = ?,
      description = ?,
      features_json = ?,
      updated_at = datetime('now')
    WHERE slug = ?
  `,
  ).run(
    input.title,
    input.floor,
    input.area,
    input.ceiling,
    input.price,
    input.priceNote,
    input.available ? 1 : 0,
    Math.max(1, input.totalUnits),
    input.bookableMode,
    input.description,
    JSON.stringify(input.features),
    slug,
  );
  return getSpaceBySlug(slug);
}

export function toggleSpaceAvailable(slug: string, available: boolean): void {
  const db = getDb();
  db.prepare("UPDATE spaces SET available = ?, updated_at = datetime('now') WHERE slug = ?").run(available ? 1 : 0, slug);
}

/* ============================================================================
 * NEWS
 * ============================================================================ */

export type NewsRecord = NewsItem & {
  id: number;
  published: boolean;
  authorId: number | null;
  createdAt: string;
  updatedAt: string;
};

function mapNewsRow(row: Record<string, unknown>): NewsRecord {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    date: String(row.date),
    category: row.category as NewsItem["category"],
    title: String(row.title),
    excerpt: String(row.excerpt),
    image: String(row.image),
    body: JSON.parse(String(row.body_json || "[]")) as string[],
    published: Boolean(row.published),
    authorId: row.author_id != null ? Number(row.author_id) : null,
    createdAt: String(row.created_at ?? ""),
    updatedAt: String(row.updated_at ?? ""),
  };
}

export function listNews(options?: { onlyPublished?: boolean }): NewsRecord[] {
  const db = getDb();
  const where = options?.onlyPublished ? "WHERE published = 1" : "";
  const rows = db.prepare(`SELECT * FROM news ${where} ORDER BY date DESC, id DESC`).all();
  return rows.map(mapNewsRow);
}

export function getNewsBySlug(slug: string, onlyPublished = true): NewsRecord | null {
  const db = getDb();
  const query = onlyPublished
    ? "SELECT * FROM news WHERE slug = ? AND published = 1"
    : "SELECT * FROM news WHERE slug = ?";
  const row = db.prepare(query).get(slug);
  return row ? mapNewsRow(row) : null;
}

export function getNewsById(id: number): NewsRecord | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM news WHERE id = ?").get(id);
  return row ? mapNewsRow(row) : null;
}

function makeUniqueNewsSlug(base: string, ignoreId?: number): string {
  const db = getDb();
  const clean = slugify(base) || `news-${Date.now()}`;
  let candidate = clean;
  let counter = 2;
  while (true) {
    const row = db.prepare("SELECT id FROM news WHERE slug = ?").get(candidate) as { id: number } | undefined;
    if (!row || (ignoreId != null && Number(row.id) === ignoreId)) return candidate;
    candidate = `${clean}-${counter++}`;
  }
}

export function createNews(input: {
  title: string;
  slug?: string;
  date: string;
  category: NewsItem["category"];
  excerpt: string;
  image: string;
  body: string[];
  published: boolean;
  authorId: number;
}): NewsRecord {
  const db = getDb();
  const slug = makeUniqueNewsSlug(input.slug?.trim() || input.title);
  const res = db
    .prepare(
      `
      INSERT INTO news (slug, date, category, title, excerpt, image, body_json, published, author_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    )
    .run(
      slug,
      input.date,
      input.category,
      input.title,
      input.excerpt,
      input.image,
      JSON.stringify(input.body),
      input.published ? 1 : 0,
      input.authorId,
    );
  return getNewsById(Number(res.lastInsertRowid))!;
}

export function updateNews(
  id: number,
  input: {
    title: string;
    slug?: string;
    date: string;
    category: NewsItem["category"];
    excerpt: string;
    image: string;
    body: string[];
    published: boolean;
  },
): NewsRecord | null {
  const db = getDb();
  const existing = getNewsById(id);
  if (!existing) return null;
  const slug = makeUniqueNewsSlug(input.slug?.trim() || existing.slug, id);
  db.prepare(
    `
    UPDATE news SET
      slug = ?,
      date = ?,
      category = ?,
      title = ?,
      excerpt = ?,
      image = ?,
      body_json = ?,
      published = ?,
      updated_at = datetime('now')
    WHERE id = ?
  `,
  ).run(
    slug,
    input.date,
    input.category,
    input.title,
    input.excerpt,
    input.image,
    JSON.stringify(input.body),
    input.published ? 1 : 0,
    id,
  );
  return getNewsById(id);
}

export function deleteNews(id: number): void {
  const db = getDb();
  db.prepare("DELETE FROM news WHERE id = ?").run(id);
}

/* ============================================================================
 * BOOKINGS
 * ============================================================================ */

export type BookingRecord = {
  id: number;
  spaceSlug: string;
  spaceTitle: string;
  bookableMode: BookableMode;
  kind: BookingKind;
  status: BookingStatus;
  startDate: string;
  endDate: string;
  startTime: string | null;
  endTime: string | null;
  units: number;
  guestsCount: number | null;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  company: string;
  notes: string;
  adminComment: string;
  createdBy: number | null;
  createdAt: string;
  updatedAt: string;
};

function mapBookingRow(row: Record<string, unknown>): BookingRecord {
  return {
    id: Number(row.id),
    spaceSlug: String(row.space_slug),
    spaceTitle: String(row.space_title ?? row.space_slug),
    bookableMode: (row.bookable_mode as BookableMode) ?? "hourly",
    kind: (row.kind as BookingKind) ?? "booking",
    status: (row.status as BookingStatus) ?? "pending",
    startDate: String(row.start_date),
    endDate: String(row.end_date),
    startTime: row.start_time ? String(row.start_time) : null,
    endTime: row.end_time ? String(row.end_time) : null,
    units: Number(row.units ?? 1),
    guestsCount: row.guests_count != null ? Number(row.guests_count) : null,
    customerName: String(row.customer_name),
    customerPhone: String(row.customer_phone ?? ""),
    customerEmail: String(row.customer_email ?? ""),
    company: String(row.company ?? ""),
    notes: String(row.notes ?? ""),
    adminComment: String(row.admin_comment ?? ""),
    createdBy: row.created_by != null ? Number(row.created_by) : null,
    createdAt: String(row.created_at ?? ""),
    updatedAt: String(row.updated_at ?? ""),
  };
}

export function listBookings(filters?: { spaceSlug?: string; status?: BookingStatus }): BookingRecord[] {
  const db = getDb();
  const clauses: string[] = [];
  const params: (string | number)[] = [];
  if (filters?.spaceSlug) {
    clauses.push("b.space_slug = ?");
    params.push(filters.spaceSlug);
  }
  if (filters?.status) {
    clauses.push("b.status = ?");
    params.push(filters.status);
  }
  const where = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = db
    .prepare(
      `
      SELECT b.*, s.title AS space_title, s.bookable_mode AS bookable_mode
      FROM bookings b
      JOIN spaces s ON s.slug = b.space_slug
      ${where}
      ORDER BY b.start_date ASC, COALESCE(b.start_time, '00:00') ASC, b.id DESC
    `,
    )
    .all(...params);
  return rows.map(mapBookingRow);
}

/** Публичные (обезличенные!) записи для отображения занятости в календаре на сайте. */
export function listPublicCalendarBookings(spaceSlug: string): CalendarBookingItem[] {
  const db = getDb();
  const rows = db
    .prepare(
      `
      SELECT id, space_slug, kind, status, start_date, end_date, start_time, end_time, units
      FROM bookings
      WHERE space_slug = ? AND status = 'confirmed'
      ORDER BY start_date ASC, COALESCE(start_time, '00:00') ASC
    `,
    )
    .all(spaceSlug);
  return rows.map((row) => ({
    id: Number(row.id),
    spaceSlug: String(row.space_slug),
    kind: row.kind as BookingKind,
    status: row.status as BookingStatus,
    startDate: String(row.start_date),
    endDate: String(row.end_date),
    startTime: row.start_time ? String(row.start_time) : null,
    endTime: row.end_time ? String(row.end_time) : null,
    units: Number(row.units ?? 1),
  }));
}

export function getBookingById(id: number): BookingRecord | null {
  const db = getDb();
  const row = db
    .prepare(
      `
      SELECT b.*, s.title AS space_title, s.bookable_mode AS bookable_mode
      FROM bookings b
      JOIN spaces s ON s.slug = b.space_slug
      WHERE b.id = ?
    `,
    )
    .get(id);
  return row ? mapBookingRow(row) : null;
}

export function checkBookingAvailability(input: {
  spaceSlug: string;
  startDate: string;
  endDate: string;
  startTime: string | null;
  endTime: string | null;
  units: number;
  ignoreBookingId?: number;
}): { ok: true } | { ok: false; reason: string } {
  const space = getSpaceBySlug(input.spaceSlug);
  if (!space) return { ok: false, reason: "Помещение не найдено" };

  const existing = listPublicCalendarBookings(input.spaceSlug);

  if (space.bookableMode === "hourly") {
    const startTime = input.startTime || "08:00";
    const endTime = input.endTime || "22:00";
    if (startTime >= endTime) {
      return { ok: false, reason: "Время окончания должно быть позже времени начала" };
    }
    const free = isHourlySlotFree(existing, input.startDate, startTime, endTime, input.ignoreBookingId);
    if (!free) {
      return { ok: false, reason: "Выбранный интервал пересекается с подтверждённой бронью или закрытой датой" };
    }
    return { ok: true };
  }

  // daily (номера) или многодневная блокировка
  const effectiveEnd = input.endDate > input.startDate ? input.endDate : addDaysIso(input.startDate, 1);
  const availableUnits = getDailyMinAvailable(
    existing,
    space.totalUnits,
    input.startDate,
    effectiveEnd,
    input.ignoreBookingId,
  );
  if (input.units > availableUnits) {
    return {
      ok: false,
      reason:
        availableUnits === 0
          ? "На выбранные даты свободных мест нет"
          : `На выбранные даты свободно только ${availableUnits} из ${space.totalUnits}`,
    };
  }
  return { ok: true };
}

export function createBooking(input: {
  spaceSlug: string;
  kind?: BookingKind;
  status?: BookingStatus;
  startDate: string;
  endDate: string;
  startTime?: string | null;
  endTime?: string | null;
  units?: number;
  guestsCount?: number | null;
  customerName: string;
  customerPhone?: string;
  customerEmail?: string;
  company?: string;
  notes?: string;
  adminComment?: string;
  createdBy?: number | null;
}): BookingRecord {
  const db = getDb();
  const res = db
    .prepare(
      `
      INSERT INTO bookings (
        space_slug, kind, status, start_date, end_date, start_time, end_time,
        units, guests_count, customer_name, customer_phone, customer_email,
        company, notes, admin_comment, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    )
    .run(
      input.spaceSlug,
      input.kind ?? "booking",
      input.status ?? "pending",
      input.startDate,
      input.endDate,
      input.startTime ?? null,
      input.endTime ?? null,
      Math.max(1, input.units ?? 1),
      input.guestsCount ?? null,
      input.customerName,
      input.customerPhone ?? "",
      input.customerEmail ?? "",
      input.company ?? "",
      input.notes ?? "",
      input.adminComment ?? "",
      input.createdBy ?? null,
    );
  return getBookingById(Number(res.lastInsertRowid))!;
}

export function updateBooking(
  id: number,
  input: {
    status: BookingStatus;
    startDate: string;
    endDate: string;
    startTime: string | null;
    endTime: string | null;
    units: number;
    adminComment: string;
  },
): BookingRecord | null {
  const db = getDb();
  db.prepare(
    `
    UPDATE bookings SET
      status = ?,
      start_date = ?,
      end_date = ?,
      start_time = ?,
      end_time = ?,
      units = ?,
      admin_comment = ?,
      updated_at = datetime('now')
    WHERE id = ?
  `,
  ).run(
    input.status,
    input.startDate,
    input.endDate,
    input.startTime,
    input.endTime,
    Math.max(1, input.units),
    input.adminComment,
    id,
  );
  return getBookingById(id);
}

export function deleteBooking(id: number): void {
  const db = getDb();
  db.prepare("DELETE FROM bookings WHERE id = ?").run(id);
}

/* ============================================================================
 * LEADS
 * ============================================================================ */

export type LeadStatus = "new" | "in_progress" | "done" | "cancelled";

export type LeadRecord = {
  id: number;
  topic: string;
  name: string;
  phone: string;
  email: string;
  company: string;
  message: string;
  page: string;
  spaceSlug: string | null;
  status: LeadStatus;
  managerNote: string;
  createdAt: string;
  updatedAt: string;
};

function mapLeadRow(row: Record<string, unknown>): LeadRecord {
  return {
    id: Number(row.id),
    topic: String(row.topic),
    name: String(row.name),
    phone: String(row.phone),
    email: String(row.email ?? ""),
    company: String(row.company ?? ""),
    message: String(row.message ?? ""),
    page: String(row.page ?? ""),
    spaceSlug: row.space_slug ? String(row.space_slug) : null,
    status: (row.status as LeadStatus) ?? "new",
    managerNote: String(row.manager_note ?? ""),
    createdAt: String(row.created_at ?? ""),
    updatedAt: String(row.updated_at ?? ""),
  };
}

export function listLeads(): LeadRecord[] {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM leads ORDER BY created_at DESC, id DESC").all();
  return rows.map(mapLeadRow);
}

export function createLead(input: {
  topic: string;
  name: string;
  phone: string;
  email?: string;
  company?: string;
  message?: string;
  page?: string;
  spaceSlug?: string | null;
}): number {
  const db = getDb();
  const res = db
    .prepare(
      `
      INSERT INTO leads (topic, name, phone, email, company, message, page, space_slug)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `,
    )
    .run(
      input.topic,
      input.name,
      input.phone,
      input.email ?? "",
      input.company ?? "",
      input.message ?? "",
      input.page ?? "",
      input.spaceSlug ?? null,
    );
  return Number(res.lastInsertRowid);
}

export function updateLead(id: number, status: LeadStatus, managerNote: string): void {
  const db = getDb();
  db.prepare("UPDATE leads SET status = ?, manager_note = ?, updated_at = datetime('now') WHERE id = ?").run(
    status,
    managerNote,
    id,
  );
}

export function deleteLead(id: number): void {
  const db = getDb();
  db.prepare("DELETE FROM leads WHERE id = ?").run(id);
}

/* ============================================================================
 * USERS
 * ============================================================================ */

export type UserRecord = {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  active: boolean;
  createdAt: string;
};

export type UserWithPassword = UserRecord & { passwordHash: string };

function mapUserRow(row: Record<string, unknown>): UserRecord {
  return {
    id: Number(row.id),
    email: String(row.email),
    name: String(row.name),
    role: row.role as UserRole,
    active: Boolean(row.active),
    createdAt: String(row.created_at ?? ""),
  };
}

export function getUserByEmail(email: string): UserWithPassword | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM users WHERE email = ?").get(email.trim().toLowerCase());
  if (!row) return null;
  return {
    ...mapUserRow(row),
    passwordHash: String(row.password_hash),
  };
}

export function listUsers(): UserRecord[] {
  const db = getDb();
  const rows = db.prepare("SELECT id, email, name, role, active, created_at FROM users ORDER BY id ASC").all();
  return rows.map(mapUserRow);
}

export function createUser(input: { email: string; name: string; role: UserRole; password: string }): UserRecord {
  const db = getDb();
  const res = db
    .prepare("INSERT INTO users (email, name, role, password_hash, active) VALUES (?, ?, ?, ?, 1)")
    .run(input.email.trim().toLowerCase(), input.name.trim(), input.role, hashPassword(input.password));
  const row = db.prepare("SELECT id, email, name, role, active, created_at FROM users WHERE id = ?").get(res.lastInsertRowid);
  return mapUserRow(row!);
}

export function updateUser(
  id: number,
  input: { name: string; role: UserRole; active: boolean; password?: string },
): void {
  const db = getDb();
  if (input.password && input.password.trim().length > 0) {
    db.prepare("UPDATE users SET name = ?, role = ?, active = ?, password_hash = ? WHERE id = ?").run(
      input.name.trim(),
      input.role,
      input.active ? 1 : 0,
      hashPassword(input.password),
      id,
    );
  } else {
    db.prepare("UPDATE users SET name = ?, role = ?, active = ? WHERE id = ?").run(
      input.name.trim(),
      input.role,
      input.active ? 1 : 0,
      id,
    );
  }
  if (!input.active) {
    db.prepare("DELETE FROM sessions WHERE user_id = ?").run(id);
  }
}

export function deleteUser(id: number): void {
  const db = getDb();
  db.prepare("DELETE FROM users WHERE id = ?").run(id);
}

/* ============================================================================
 * CHATS (бот → онлайн-консультант)
 * ============================================================================ */

export type ChatMode = "bot" | "human" | "closed";
export type ChatSender = "visitor" | "bot" | "agent";

export type ChatSessionRecord = {
  id: string;
  mode: ChatMode;
  visitorName: string;
  visitorPhone: string;
  page: string;
  unreadForAdmin: number;
  assignedUserId: number | null;
  createdAt: string;
  updatedAt: string;
};

export type ChatMessageRecord = {
  id: number;
  sessionId: string;
  sender: ChatSender;
  authorName: string;
  body: string;
  createdAt: string;
};

export type AdminChatSessionSummary = ChatSessionRecord & {
  lastMessage: string;
  lastSender: ChatSender | null;
  messageCount: number;
};

function mapChatSessionRow(row: Record<string, unknown>): ChatSessionRecord {
  return {
    id: String(row.id),
    mode: (row.mode as ChatMode) ?? "bot",
    visitorName: String(row.visitor_name ?? ""),
    visitorPhone: String(row.visitor_phone ?? ""),
    page: String(row.page ?? ""),
    unreadForAdmin: Number(row.unread_for_admin ?? 0),
    assignedUserId: row.assigned_user_id != null ? Number(row.assigned_user_id) : null,
    createdAt: String(row.created_at ?? ""),
    updatedAt: String(row.updated_at ?? ""),
  };
}

function mapChatMessageRow(row: Record<string, unknown>): ChatMessageRecord {
  return {
    id: Number(row.id),
    sessionId: String(row.session_id),
    sender: row.sender as ChatSender,
    authorName: String(row.author_name ?? ""),
    body: String(row.body ?? ""),
    createdAt: String(row.created_at ?? ""),
  };
}

export function getChatSession(sessionId: string): ChatSessionRecord | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM chat_sessions WHERE id = ?").get(sessionId);
  return row ? mapChatSessionRow(row) : null;
}

export function getOrCreateChatSession(sessionId: string, page = ""): ChatSessionRecord {
  const existing = getChatSession(sessionId);
  if (existing) {
    if (page && !existing.page) {
      const db = getDb();
      db.prepare("UPDATE chat_sessions SET page = ? WHERE id = ?").run(page.slice(0, 200), sessionId);
      return getChatSession(sessionId)!;
    }
    return existing;
  }

  const db = getDb();
  db.prepare(
    `INSERT INTO chat_sessions (id, mode, page) VALUES (?, 'bot', ?)`,
  ).run(sessionId, page.slice(0, 200));

  db.prepare(
    `INSERT INTO chat_messages (session_id, sender, author_name, body) VALUES (?, 'bot', 'Бот Технопарка', ?)`,
  ).run(
    sessionId,
    "Здравствуйте! Я виртуальный помощник УК Технопарк. Подскажу по свободным офисам, складам, конференц-залу, номерам и контактам — или сразу позову живого менеджера.",
  );

  return getChatSession(sessionId)!;
}

export function listChatMessages(sessionId: string, afterId?: number): ChatMessageRecord[] {
  const db = getDb();
  const rows =
    afterId && afterId > 0
      ? db
          .prepare("SELECT * FROM chat_messages WHERE session_id = ? AND id > ? ORDER BY id ASC")
          .all(sessionId, afterId)
      : db.prepare("SELECT * FROM chat_messages WHERE session_id = ? ORDER BY id ASC").all(sessionId);
  return rows.map(mapChatMessageRow);
}

export function addChatMessage(input: {
  sessionId: string;
  sender: ChatSender;
  authorName?: string;
  body: string;
}): ChatMessageRecord {
  const db = getDb();
  const session = getChatSession(input.sessionId);
  const res = db
    .prepare(
      `INSERT INTO chat_messages (session_id, sender, author_name, body) VALUES (?, ?, ?, ?)`,
    )
    .run(input.sessionId, input.sender, input.authorName ?? "", input.body);

  if (input.sender === "visitor" && session?.mode === "human") {
    db.prepare(
      `UPDATE chat_sessions SET unread_for_admin = unread_for_admin + 1, updated_at = datetime('now') WHERE id = ?`,
    ).run(input.sessionId);
  } else {
    db.prepare(`UPDATE chat_sessions SET updated_at = datetime('now') WHERE id = ?`).run(input.sessionId);
  }

  const row = db.prepare("SELECT * FROM chat_messages WHERE id = ?").get(res.lastInsertRowid);
  return mapChatMessageRow(row!);
}

export function escalateChatToHuman(input: {
  sessionId: string;
  visitorName: string;
  visitorPhone: string;
  page?: string;
}): ChatSessionRecord {
  const db = getDb();
  const existing = getOrCreateChatSession(input.sessionId, input.page);

  db.prepare(
    `
    UPDATE chat_sessions SET
      mode = 'human',
      visitor_name = ?,
      visitor_phone = ?,
      page = CASE WHEN ? != '' THEN ? ELSE page END,
      unread_for_admin = unread_for_admin + 1,
      updated_at = datetime('now')
    WHERE id = ?
  `,
  ).run(
    input.visitorName.slice(0, 120),
    input.visitorPhone.slice(0, 40),
    (input.page ?? "").slice(0, 200),
    (input.page ?? "").slice(0, 200),
    existing.id,
  );

  db.prepare(
    `INSERT INTO chat_messages (session_id, sender, author_name, body) VALUES (?, 'bot', 'Бот Технопарка', ?)`,
  ).run(
    existing.id,
    `Передал диалог менеджеру, ${input.visitorName}. Напишите ваш вопрос прямо здесь — консультант ответит в этом чате или перезвонит на ${input.visitorPhone}.`,
  );

  return getChatSession(existing.id)!;
}

export function listAdminChatSessions(): AdminChatSessionSummary[] {
  const db = getDb();
  const rows = db
    .prepare(
      `
      SELECT
        s.*,
        (SELECT COUNT(*) FROM chat_messages m WHERE m.session_id = s.id) AS message_count,
        (SELECT COUNT(*) FROM chat_messages m WHERE m.session_id = s.id AND m.sender = 'visitor') AS visitor_count,
        (SELECT m.body FROM chat_messages m WHERE m.session_id = s.id ORDER BY m.id DESC LIMIT 1) AS last_message,
        (SELECT m.sender FROM chat_messages m WHERE m.session_id = s.id ORDER BY m.id DESC LIMIT 1) AS last_sender
      FROM chat_sessions s
      WHERE s.mode != 'bot' OR (SELECT COUNT(*) FROM chat_messages m WHERE m.session_id = s.id AND m.sender = 'visitor') > 0
      ORDER BY s.unread_for_admin DESC, s.updated_at DESC
    `,
    )
    .all();

  return rows.map((row) => ({
    ...mapChatSessionRow(row),
    lastMessage: String(row.last_message ?? ""),
    lastSender: (row.last_sender as ChatSender) ?? null,
    messageCount: Number(row.message_count ?? 0),
  }));
}

export function markChatReadByAdmin(sessionId: string): void {
  const db = getDb();
  db.prepare("UPDATE chat_sessions SET unread_for_admin = 0 WHERE id = ?").run(sessionId);
}

export function updateChatMode(sessionId: string, mode: ChatMode, assignedUserId?: number | null): ChatSessionRecord | null {
  const db = getDb();
  if (assignedUserId !== undefined) {
    db.prepare(
      "UPDATE chat_sessions SET mode = ?, assigned_user_id = ?, updated_at = datetime('now') WHERE id = ?",
    ).run(mode, assignedUserId, sessionId);
  } else {
    db.prepare("UPDATE chat_sessions SET mode = ?, updated_at = datetime('now') WHERE id = ?").run(mode, sessionId);
  }
  return getChatSession(sessionId);
}

export function deleteChatSession(sessionId: string): void {
  const db = getDb();
  db.prepare("DELETE FROM chat_sessions WHERE id = ?").run(sessionId);
}

/* ============================================================================
 * DASHBOARD SUMMARY
 * ============================================================================ */

export function getDashboardSummary() {
  const db = getDb();
  const newLeads = Number((db.prepare("SELECT COUNT(*) as c FROM leads WHERE status = 'new'").get() as { c: number }).c);
  const totalLeads = Number((db.prepare("SELECT COUNT(*) as c FROM leads").get() as { c: number }).c);
  const pendingBookings = Number(
    (db.prepare("SELECT COUNT(*) as c FROM bookings WHERE status = 'pending'").get() as { c: number }).c,
  );
  const confirmedBookings = Number(
    (db.prepare("SELECT COUNT(*) as c FROM bookings WHERE status = 'confirmed' AND kind = 'booking'").get() as { c: number }).c,
  );
  const availableSpaces = Number(
    (db.prepare("SELECT COUNT(*) as c FROM spaces WHERE available = 1").get() as { c: number }).c,
  );
  const totalSpaces = Number((db.prepare("SELECT COUNT(*) as c FROM spaces").get() as { c: number }).c);
  const publishedNews = Number((db.prepare("SELECT COUNT(*) as c FROM news WHERE published = 1").get() as { c: number }).c);
  const draftNews = Number((db.prepare("SELECT COUNT(*) as c FROM news WHERE published = 0").get() as { c: number }).c);
  const usersCount = Number((db.prepare("SELECT COUNT(*) as c FROM users WHERE active = 1").get() as { c: number }).c);
  const unreadChats = Number(
    (db.prepare("SELECT COUNT(*) as c FROM chat_sessions WHERE mode = 'human' AND unread_for_admin > 0").get() as { c: number }).c,
  );
  const activeChats = Number(
    (db.prepare("SELECT COUNT(*) as c FROM chat_sessions WHERE mode = 'human'").get() as { c: number }).c,
  );

  return {
    newLeads,
    totalLeads,
    pendingBookings,
    confirmedBookings,
    availableSpaces,
    totalSpaces,
    publishedNews,
    draftNews,
    usersCount,
    unreadChats,
    activeChats,
  };
}
