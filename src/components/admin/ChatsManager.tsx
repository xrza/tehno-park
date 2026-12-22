"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Bot, CheckCircle2, Headset, LoaderCircle, MessageSquare, Send, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { AdminChatSessionSummary, ChatMessageRecord, ChatMode } from "@/lib/repository";
import { cn } from "@/lib/utils";

const MODE_META: Record<ChatMode, { label: string; badge: string }> = {
  human: { label: "Онлайн-чат", badge: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300" },
  bot: { label: "Бот", badge: "border-line-strong bg-graphite-deep text-steel" },
  closed: { label: "Закрыт", badge: "border-line-strong bg-graphite-deep/50 text-steel/70" },
};

export function ChatsManager({ initialSessions }: { initialSessions: AdminChatSessionSummary[] }) {
  const [sessions, setSessions] = useState<AdminChatSessionSummary[]>(initialSessions);
  const [selectedId, setSelectedId] = useState<string | null>(initialSessions[0]?.id ?? null);
  const [messages, setMessages] = useState<ChatMessageRecord[]>([]);
  const [loadingThread, setLoadingThread] = useState(false);
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const selectedIdRef = useRef<string | null>(selectedId);

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  const activeSession = sessions.find((s) => s.id === selectedId) ?? null;

  const refresh = useCallback(async (targetId?: string | null) => {
    const sid = targetId ?? selectedIdRef.current;
    const url = sid ? `/api/admin/chats?sessionId=${encodeURIComponent(sid)}` : "/api/admin/chats";
    try {
      const res = await fetch(url);
      if (!res.ok) return;
      const data = (await res.json()) as {
        sessions?: AdminChatSessionSummary[];
        messages?: ChatMessageRecord[];
      };
      if (data.sessions) setSessions(data.sessions);
      if (data.messages && sid === selectedIdRef.current) {
        setMessages(data.messages);
      }
    } catch {
      // Игнорируем разовые ошибки сети при фоновом опросе
    }
  }, []);

  // Загружаем выбранный диалог при смене
  const selectSession = async (id: string) => {
    setSelectedId(id);
    selectedIdRef.current = id;
    setFeedback(null);
    setLoadingThread(true);
    try {
      const res = await fetch(`/api/admin/chats?sessionId=${encodeURIComponent(id)}`);
      if (!res.ok) return;
      const data = (await res.json()) as {
        sessions?: AdminChatSessionSummary[];
        messages?: ChatMessageRecord[];
      };
      if (data.sessions) setSessions(data.sessions);
      if (data.messages) setMessages(data.messages);
    } finally {
      setLoadingThread(false);
    }
  };

  // При первом показе подгружаем сообщения первого диалога + опрос каждые 4 секунды
  useEffect(() => {
    if (selectedIdRef.current) {
      void refresh(selectedIdRef.current);
    }
    const timer = setInterval(() => {
      void refresh();
    }, 4000);
    return () => clearInterval(timer);
  }, [refresh]);

  const handleSendReply = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedId || !reply.trim() || sending) return;
    setSending(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/chats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reply", sessionId: selectedId, text: reply.trim() }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback({ type: "err", text: data.error ?? "Не удалось отправить ответ" });
      } else {
        setReply("");
        await refresh(selectedId);
      }
    } catch {
      setFeedback({ type: "err", text: "Ошибка сети" });
    } finally {
      setSending(false);
    }
  };

  const handleSetMode = async (mode: ChatMode) => {
    if (!selectedId) return;
    setFeedback(null);
    const res = await fetch("/api/admin/chats", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "set_mode", sessionId: selectedId, mode }),
    });
    if (res.ok) {
      setFeedback({
        type: "ok",
        text: mode === "human" ? "Вы подключились к диалогу" : mode === "closed" ? "Диалог закрыт" : "Диалог возвращён боту",
      });
      await refresh(selectedId);
    }
  };

  const handleDelete = async () => {
    if (!selectedId || !confirm("Удалить этот диалог и всю историю переписки?")) return;
    const res = await fetch("/api/admin/chats", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete", sessionId: selectedId }),
    });
    if (res.ok) {
      setFeedback({ type: "ok", text: "Диалог удалён" });
      const next = sessions.filter((s) => s.id !== selectedId);
      setSessions(next);
      setMessages([]);
      const nextId = next[0]?.id ?? null;
      setSelectedId(nextId);
      selectedIdRef.current = nextId;
      if (nextId) void refresh(nextId);
    }
  };

  return (
    <div className="grid gap-4">
      {feedback ? (
        <div
          className={
            feedback.type === "ok"
              ? "rounded-md border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-300"
              : "rounded-md border border-brand/40 bg-brand/10 px-4 py-2.5 text-sm text-brand"
          }
        >
          {feedback.text}
        </div>
      ) : null}

      <div className="grid min-h-[560px] overflow-hidden rounded-lg border bg-graphite lg:grid-cols-12">
        {/* Список диалогов */}
        <aside className="max-h-[560px] overflow-y-auto border-b lg:col-span-4 lg:border-r lg:border-b-0">
          {sessions.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center p-8 text-center text-sm text-steel">
              <MessageSquare className="mb-3 size-8 text-steel/50" />
              Пока нет диалогов. Как только посетитель напишет в виджет на сайте, чат появится здесь.
            </div>
          ) : (
            <div className="divide-y divide-line">
              {sessions.map((s) => {
                const isSelected = s.id === selectedId;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => void selectSession(s.id)}
                    className={cn(
                      "w-full p-4 text-left transition-colors",
                      isSelected ? "bg-graphite-raised" : "hover:bg-graphite-deep/50",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-medium">
                        {s.visitorName || "Посетитель сайта"}
                      </span>
                      {s.unreadForAdmin > 0 ? (
                        <span className="rounded-sm bg-brand px-1.5 py-0.5 font-mono text-xs text-white">
                          {s.unreadForAdmin}
                        </span>
                      ) : null}
                    </div>
                    {s.visitorPhone ? (
                      <p className="mt-0.5 font-mono text-xs text-brand">{s.visitorPhone}</p>
                    ) : null}
                    <p className="mt-1.5 line-clamp-2 text-xs text-steel">{s.lastMessage || "—"}</p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className={cn("rounded-sm border px-1.5 py-0.5 font-mono text-[0.65rem]", MODE_META[s.mode].badge)}>
                        {MODE_META[s.mode].label}
                      </span>
                      <span className="font-mono text-[0.65rem] text-steel">{s.updatedAt.slice(5, 16)}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </aside>

        {/* Активная переписка */}
        <div className="flex flex-col lg:col-span-8">
          {!activeSession ? (
            <div className="flex flex-1 items-center justify-center p-10 text-sm text-steel">
              Выберите диалог слева, чтобы посмотреть переписку и ответить клиенту.
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-graphite-deep/40 p-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-medium">{activeSession.visitorName || "Посетитель сайта"}</h2>
                    <span className={cn("rounded-sm border px-2 py-0.5 font-mono text-xs", MODE_META[activeSession.mode].badge)}>
                      {MODE_META[activeSession.mode].label}
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-xs text-steel">
                    {activeSession.visitorPhone ? (
                      <a href={`tel:${activeSession.visitorPhone}`} className="mr-3 text-brand hover:underline">
                        {activeSession.visitorPhone}
                      </a>
                    ) : (
                      <span className="mr-3">Телефон ещё не оставлен</span>
                    )}
                    {activeSession.page ? `страница: ${activeSession.page}` : ""}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {activeSession.mode !== "human" ? (
                    <Button type="button" size="sm" onClick={() => void handleSetMode("human")}>
                      <Headset className="mr-1.5 size-3.5" /> Подключиться
                    </Button>
                  ) : null}
                  {activeSession.mode !== "bot" ? (
                    <Button type="button" variant="outline" size="sm" onClick={() => void handleSetMode("bot")}>
                      <Bot className="mr-1.5 size-3.5" /> Вернуть боту
                    </Button>
                  ) : null}
                  {activeSession.mode !== "closed" ? (
                    <Button type="button" variant="outline" size="sm" onClick={() => void handleSetMode("closed")}>
                      <CheckCircle2 className="mr-1.5 size-3.5" /> Закрыть
                    </Button>
                  ) : null}
                  <Button type="button" variant="outline" size="icon-sm" onClick={() => void handleDelete()} aria-label="Удалить диалог">
                    <Trash2 className="size-3.5 text-brand" />
                  </Button>
                </div>
              </div>

              <div className="max-h-[390px] flex-1 space-y-3 overflow-y-auto p-4">
                {loadingThread ? (
                  <div className="flex h-full items-center justify-center text-steel">
                    <LoaderCircle className="size-5 animate-spin" />
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isAgent = msg.sender === "agent";
                    const isBot = msg.sender === "bot";
                    return (
                      <div
                        key={msg.id}
                        className={cn("flex flex-col", isAgent ? "items-end" : "items-start")}
                      >
                        <span className="mb-1 font-mono text-[0.6875rem] text-steel">
                          {msg.authorName || (isAgent ? "Менеджер" : isBot ? "Бот" : "Клиент")} ·{" "}
                          {msg.createdAt.slice(11, 16)}
                        </span>
                        <div
                          className={cn(
                            "max-w-[80%] rounded-lg px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line",
                            isAgent
                              ? "bg-brand text-white"
                              : isBot
                                ? "border border-line-strong bg-graphite-deep/80 text-steel"
                                : "border border-emerald-500/35 bg-emerald-500/10 text-foreground",
                          )}
                        >
                          {msg.body}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <form onSubmit={handleSendReply} className="flex gap-2 border-t bg-graphite-deep/40 p-3">
                <Input
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Напишите ответ — клиент увидит его в чате на сайте…"
                  disabled={sending}
                  className="h-11 flex-1 rounded-md border-line-strong bg-graphite-deep px-3.5 text-sm"
                />
                <Button type="submit" size="lg" disabled={sending || !reply.trim()}>
                  {sending ? <LoaderCircle className="size-4 animate-spin" /> : <Send className="mr-1.5 size-4" />}
                  Отправить
                </Button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
