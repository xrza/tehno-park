import { NextResponse } from "next/server";

import { generateBotReply } from "@/lib/chat-bot";
import { notifyLead } from "@/lib/notify";
import {
  addChatMessage,
  escalateChatToHuman,
  getChatSession,
  getOrCreateChatSession,
  listChatMessages,
  updateChatMode,
} from "@/lib/repository";

export const dynamic = "force-dynamic";

const SESSION_ID_RE = /^[a-zA-Z0-9_-]{8,64}$/;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("sessionId")?.trim() ?? "";
  const page = searchParams.get("page")?.trim() ?? "";
  const afterIdParam = Number(searchParams.get("afterId") ?? "0");
  const afterId = Number.isFinite(afterIdParam) && afterIdParam > 0 ? afterIdParam : undefined;

  if (!SESSION_ID_RE.test(sessionId)) {
    return NextResponse.json({ error: "Некорректный идентификатор диалога" }, { status: 400 });
  }

  const session = getOrCreateChatSession(sessionId, page);
  const messages = listChatMessages(session.id, afterId);

  return NextResponse.json({ session, messages });
}

export async function POST(request: Request) {
  let payload: Record<string, unknown>;
  try {
    payload = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Некорректный JSON" }, { status: 400 });
  }

  const sessionId = String(payload.sessionId ?? "").trim();
  const action = String(payload.action ?? "message");
  const page = String(payload.page ?? "").trim().slice(0, 200);

  if (!SESSION_ID_RE.test(sessionId)) {
    return NextResponse.json({ error: "Некорректный идентификатор диалога" }, { status: 400 });
  }

  if (action === "connect_human") {
    const name = String(payload.name ?? "").trim();
    const phone = String(payload.phone ?? "").trim();
    if (name.length < 2) {
      return NextResponse.json({ error: "Укажите, как к вам обращаться" }, { status: 400 });
    }
    if (phone.replace(/\D/g, "").length < 10) {
      return NextResponse.json({ error: "Проверьте номер телефона" }, { status: 400 });
    }

    const session = escalateChatToHuman({
      sessionId,
      visitorName: name,
      visitorPhone: phone,
      page,
    });
    const messages = listChatMessages(session.id);

    const recentContext = messages
      .filter((m) => m.sender === "visitor")
      .slice(-3)
      .map((m) => `«${m.body}»`)
      .join("; ");

    await notifyLead({
      topic: "other",
      name,
      phone,
      email: "",
      company: "",
      message: `Клиент запросил онлайн-консультанта в чате на сайте.${
        recentContext ? `\nПоследние сообщения: ${recentContext}` : ""
      }\nОтветить в кабинете: /admin/chats`,
      page: page || "/",
    }).catch(() => {});

    return NextResponse.json({ session, messages });
  }

  // Обычное сообщение посетителя
  const text = String(payload.text ?? "").trim().slice(0, 1500);
  if (!text) {
    return NextResponse.json({ error: "Введите текст сообщения" }, { status: 400 });
  }

  let session = getOrCreateChatSession(sessionId, page);
  if (session.mode === "closed") {
    session = updateChatMode(session.id, session.visitorPhone ? "human" : "bot") ?? session;
  }

  addChatMessage({
    sessionId: session.id,
    sender: "visitor",
    authorName: session.visitorName || "Гость",
    body: text,
  });

  let suggestHuman = false;
  if (session.mode === "bot") {
    const bot = generateBotReply(text);
    suggestHuman = Boolean(bot.suggestHuman);
    addChatMessage({
      sessionId: session.id,
      sender: "bot",
      authorName: "Бот Технопарка",
      body: bot.reply,
    });
  }

  const freshSession = getChatSession(session.id)!;
  const messages = listChatMessages(session.id);

  return NextResponse.json({ session: freshSession, messages, suggestHuman });
}
