import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import {
  addChatMessage,
  deleteChatSession,
  getChatSession,
  listAdminChatSessions,
  listChatMessages,
  markChatReadByAdmin,
  updateChatMode,
  type ChatMode,
} from "@/lib/repository";
import { canAccess } from "@/lib/roles";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user || !canAccess(user.role, "chats")) {
    return NextResponse.json({ error: "Нет доступа" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("sessionId")?.trim() ?? "";

  if (sessionId) {
    const activeSession = getChatSession(sessionId);
    if (activeSession) {
      markChatReadByAdmin(sessionId);
      const messages = listChatMessages(sessionId);
      const sessions = listAdminChatSessions();
      return NextResponse.json({ sessions, activeSession: { ...activeSession, unreadForAdmin: 0 }, messages });
    }
  }

  const sessions = listAdminChatSessions();
  return NextResponse.json({ sessions });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || !canAccess(user.role, "chats")) {
    return NextResponse.json({ error: "Нет доступа" }, { status: 403 });
  }

  let payload: Record<string, unknown>;
  try {
    payload = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Некорректный JSON" }, { status: 400 });
  }

  const action = String(payload.action ?? "reply");
  const sessionId = String(payload.sessionId ?? "").trim();
  if (!sessionId) {
    return NextResponse.json({ error: "Не указан диалог" }, { status: 400 });
  }

  if (action === "delete") {
    deleteChatSession(sessionId);
    return NextResponse.json({ ok: true });
  }

  if (action === "set_mode") {
    const mode = String(payload.mode ?? "human") as ChatMode;
    if (!["bot", "human", "closed"].includes(mode)) {
      return NextResponse.json({ error: "Некорректный статус диалога" }, { status: 400 });
    }
    const session = updateChatMode(sessionId, mode, user.id);
    if (!session) return NextResponse.json({ error: "Диалог не найден" }, { status: 404 });
    markChatReadByAdmin(sessionId);
    return NextResponse.json({ session: { ...session, unreadForAdmin: 0 } });
  }

  // Ответ менеджера клиенту
  const text = String(payload.text ?? "").trim().slice(0, 2000);
  if (!text) {
    return NextResponse.json({ error: "Введите текст ответа" }, { status: 400 });
  }

  const existing = getChatSession(sessionId);
  if (!existing) {
    return NextResponse.json({ error: "Диалог не найден" }, { status: 404 });
  }

  updateChatMode(sessionId, "human", user.id);
  const message = addChatMessage({
    sessionId,
    sender: "agent",
    authorName: user.name,
    body: text,
  });
  markChatReadByAdmin(sessionId);

  const session = getChatSession(sessionId)!;
  return NextResponse.json({ message, session: { ...session, unreadForAdmin: 0 } });
}
