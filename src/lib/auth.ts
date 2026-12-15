import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { getDb } from "@/lib/db";
import { canAccess, type AdminSection, type UserRole } from "@/lib/roles";

export const SESSION_COOKIE = "tp_session";
const SESSION_DAYS = 14;

export type AuthUser = {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  active: boolean;
};

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(userId: number): Promise<void> {
  const db = getDb();
  const token = randomBytes(32).toString("hex");
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000).toISOString();

  db.prepare("DELETE FROM sessions WHERE expires_at <= datetime('now')").run();
  db.prepare("INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)").run(tokenHash, userId, expiresAt);

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.COOKIE_SECURE === "true",
    path: "/",
    expires: new Date(expiresAt),
  });
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    const db = getDb();
    db.prepare("DELETE FROM sessions WHERE id = ?").run(hashToken(token));
  }
  cookieStore.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.COOKIE_SECURE === "true",
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const db = getDb();
  const row = db
    .prepare(
      `
      SELECT u.id, u.email, u.name, u.role, u.active, s.expires_at
      FROM sessions s
      JOIN users u ON u.id = s.user_id
      WHERE s.id = ?
    `,
    )
    .get(hashToken(token)) as
    | { id: number; email: string; name: string; role: UserRole; active: number; expires_at: string }
    | undefined;

  if (!row) return null;
  if (!row.active || new Date(row.expires_at).getTime() <= Date.now()) {
    db.prepare("DELETE FROM sessions WHERE id = ?").run(hashToken(token));
    return null;
  }

  return {
    id: Number(row.id),
    email: String(row.email),
    name: String(row.name),
    role: row.role,
    active: Boolean(row.active),
  };
}

export async function requireUser(): Promise<AuthUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  return user;
}

export async function requireSection(section: AdminSection): Promise<AuthUser> {
  const user = await requireUser();
  if (!canAccess(user.role, section)) {
    redirect("/admin");
  }
  return user;
}

export async function checkActionAccess(section: AdminSection): Promise<{ user: AuthUser } | { error: string }> {
  const user = await getCurrentUser();
  if (!user) return { error: "Сессия истекла — войдите снова" };
  if (!canAccess(user.role, section)) return { error: "Недостаточно прав для этого действия" };
  return { user };
}
