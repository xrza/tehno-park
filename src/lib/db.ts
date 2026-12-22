import "server-only";

import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

import { news as seedNews } from "@/data/news";
import { spaces as seedSpaces } from "@/data/spaces";
import { hashPassword } from "@/lib/password";

const globalForDb = globalThis as unknown as {
  __technoparkDb?: DatabaseSync;
};

export function getDataDir(): string {
  const customPath = process.env.DATABASE_PATH;
  if (customPath) return path.dirname(path.resolve(customPath));
  return path.join(process.cwd(), "data");
}

export function getUploadsDir(): string {
  const dir = path.join(getDataDir(), "uploads");
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function getDbPath(): string {
  if (process.env.DATABASE_PATH) {
    const resolved = path.resolve(process.env.DATABASE_PATH);
    fs.mkdirSync(path.dirname(resolved), { recursive: true });
    return resolved;
  }
  const dir = getDataDir();
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, "technopark.db");
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('admin', 'manager', 'editor')),
      password_hash TEXT NOT NULL,
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

    CREATE TABLE IF NOT EXISTS spaces (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      type TEXT NOT NULL CHECK (type IN ('office', 'warehouse', 'meeting', 'hotel')),
      floor INTEGER NOT NULL,
      area INTEGER NOT NULL,
      ceiling TEXT NOT NULL,
      price TEXT NOT NULL,
      price_note TEXT NOT NULL DEFAULT '',
      available INTEGER NOT NULL DEFAULT 1,
      total_units INTEGER NOT NULL DEFAULT 1,
      bookable_mode TEXT NOT NULL DEFAULT 'none' CHECK (bookable_mode IN ('none', 'hourly', 'daily')),
      description TEXT NOT NULL,
      features_json TEXT NOT NULL DEFAULT '[]',
      images_json TEXT NOT NULL DEFAULT '[]',
      parts_json TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS news (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      date TEXT NOT NULL,
      category TEXT NOT NULL CHECK (category IN ('Новости', 'События', 'Арендаторам')),
      title TEXT NOT NULL,
      excerpt TEXT NOT NULL,
      image TEXT NOT NULL,
      body_json TEXT NOT NULL,
      published INTEGER NOT NULL DEFAULT 1,
      author_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_news_date ON news(date DESC);

    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      space_slug TEXT NOT NULL REFERENCES spaces(slug) ON DELETE CASCADE,
      kind TEXT NOT NULL DEFAULT 'booking' CHECK (kind IN ('booking', 'block')),
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled')),
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      start_time TEXT,
      end_time TEXT,
      units INTEGER NOT NULL DEFAULT 1,
      guests_count INTEGER,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL DEFAULT '',
      customer_email TEXT NOT NULL DEFAULT '',
      company TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      admin_comment TEXT NOT NULL DEFAULT '',
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_bookings_space_dates ON bookings(space_slug, start_date, end_date);

    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      topic TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      company TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL DEFAULT '',
      page TEXT NOT NULL DEFAULT '',
      space_slug TEXT,
      status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_progress', 'done', 'cancelled')),
      manager_note TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_leads_created ON leads(created_at DESC);

    CREATE TABLE IF NOT EXISTS chat_sessions (
      id TEXT PRIMARY KEY,
      mode TEXT NOT NULL DEFAULT 'bot' CHECK (mode IN ('bot', 'human', 'closed')),
      visitor_name TEXT NOT NULL DEFAULT '',
      visitor_phone TEXT NOT NULL DEFAULT '',
      page TEXT NOT NULL DEFAULT '',
      unread_for_admin INTEGER NOT NULL DEFAULT 0,
      assigned_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_chat_sessions_updated ON chat_sessions(updated_at DESC);

    CREATE TABLE IF NOT EXISTS chat_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
      sender TEXT NOT NULL CHECK (sender IN ('visitor', 'bot', 'agent')),
      author_name TEXT NOT NULL DEFAULT '',
      body TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_chat_messages_session ON chat_messages(session_id, id ASC);
  `);
}

function getSpaceBookingDefaults(slug: string): { totalUnits: number; bookableMode: "none" | "hourly" | "daily"; priceNote: string } {
  switch (slug) {
    case "konferents-zal":
      return { totalUnits: 1, bookableMode: "hourly", priceNote: "скидка арендаторам 20%" };
    case "peregovornaya":
      return { totalUnits: 1, bookableMode: "hourly", priceNote: "почасовая аренда" };
    case "nomer-standart":
      return { totalUnits: 5, bookableMode: "daily", priceNote: "5 номеров на 4 этаже" };
    case "nomer-standart-plus":
      return { totalUnits: 1, bookableMode: "daily", priceNote: "1 номер повышенного комфорта" };
    default:
      return { totalUnits: 1, bookableMode: "none", priceNote: "без НДС и коммунальных платежей" };
  }
}

function seedIfEmpty(db: DatabaseSync) {
  const userCount = Number((db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number }).count);
  if (userCount === 0) {
    const adminEmail = (process.env.ADMIN_INITIAL_EMAIL || "admin@tehnopark.local").trim().toLowerCase();
    const adminPass = process.env.ADMIN_INITIAL_PASSWORD || "Admin123!";
    const insertUser = db.prepare(
      "INSERT INTO users (email, name, role, password_hash, active) VALUES (?, ?, ?, ?, 1)",
    );
    insertUser.run(adminEmail, "Администратор", "admin", hashPassword(adminPass));

    // Демо-учётки для тестирования ролей (в продакшене отключаются при наличии ADMIN_INITIAL_EMAIL)
    if (!process.env.ADMIN_INITIAL_EMAIL) {
      insertUser.run("manager@tehnopark.local", "Менеджер аренды", "manager", hashPassword("Manager123!"));
      insertUser.run("editor@tehnopark.local", "Редактор новостей", "editor", hashPassword("Editor123!"));
    }
  }

  const spaceCount = Number((db.prepare("SELECT COUNT(*) as count FROM spaces").get() as { count: number }).count);
  if (spaceCount === 0) {
    const insertSpace = db.prepare(`
      INSERT INTO spaces (
        slug, title, type, floor, area, ceiling, price, price_note,
        available, total_units, bookable_mode, description,
        features_json, images_json, parts_json, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    seedSpaces.forEach((space, index) => {
      const defaults = getSpaceBookingDefaults(space.slug);
      insertSpace.run(
        space.slug,
        space.title,
        space.type,
        space.floor,
        space.area,
        space.ceiling,
        space.price,
        defaults.priceNote,
        space.available ? 1 : 0,
        defaults.totalUnits,
        defaults.bookableMode,
        space.description,
        JSON.stringify(space.features),
        JSON.stringify(space.images),
        space.parts ? JSON.stringify(space.parts) : null,
        index,
      );
    });
  }

  const newsCount = Number((db.prepare("SELECT COUNT(*) as count FROM news").get() as { count: number }).count);
  if (newsCount === 0) {
    const insertNews = db.prepare(`
      INSERT INTO news (slug, date, category, title, excerpt, image, body_json, published)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1)
    `);
    for (const item of seedNews) {
      insertNews.run(
        item.slug,
        item.date,
        item.category,
        item.title,
        item.excerpt,
        item.image,
        JSON.stringify(item.body),
      );
    }
  }
}

export function getDb(): DatabaseSync {
  if (!globalForDb.__technoparkDb) {
    const db = new DatabaseSync(getDbPath());
    initSchema(db);
    seedIfEmpty(db);
    globalForDb.__technoparkDb = db;
  }
  return globalForDb.__technoparkDb;
}
