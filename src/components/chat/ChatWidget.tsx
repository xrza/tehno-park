"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Bot, Headset, LoaderCircle, MessageCircle, Send, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type ChatMode = "bot" | "human" | "closed";
type ChatSender = "visitor" | "bot" | "agent";

type ChatMessage = {
  id: number;
  sender: ChatSender;
  authorName: string;
  body: string;
  createdAt: string;
};

type ChatSession = {
  id: string;
  mode: ChatMode;
  visitorName: string;
  visitorPhone: string;
};

const STORAGE_KEY = "tp_chat_session_id";

const QUICK_REPLIES = [
  "Офисы",
  "Склады и ангар",
  "Конференц-зал",
  "Номера",
  "Контакты",
];

function getOrCreateSessionId(): string {
  try {
    const existing = localStorage.getItem(STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) return existing;
    const bytes = new Uint8Array(12);
    crypto.getRandomValues(bytes);
    const created = "tp_" + Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    localStorage.setItem(STORAGE_KEY, created);
    return created;
  } catch {
    return "tp_" + Math.random().toString(36).slice(2, 14) + Date.now().toString(36);
  }
}

export function ChatWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState<ChatSession | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [showHandoff, setShowHandoff] = useState(false);
  const [visitorName, setVisitorName] = useState("");
  const [visitorPhone, setVisitorPhone] = useState("");
  const [error, setError] = useState<string | null>(null);

  const sessionIdRef = useRef<string>("");
  const listEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    requestAnimationFrame(() => {
      listEndRef.current?.scrollIntoView({ behavior: "smooth" });
    });
  };

  const loadHistory = async (sid: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/chat?sessionId=${encodeURIComponent(sid)}&page=${encodeURIComponent(pathname)}`);
      const data = (await res.json()) as { session?: ChatSession; messages?: ChatMessage[]; error?: string };
      if (!res.ok || !data.session) {
        setError(data.error ?? "Не удалось загрузить чат");
      } else {
        setSession(data.session);
        setMessages(data.messages ?? []);
        scrollToBottom();
      }
    } catch {
      setError("Ошибка соединения. Попробуйте ещё раз.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpen = () => {
    const nextOpen = !open;
    setOpen(nextOpen);
    if (nextOpen) {
      if (!sessionIdRef.current) {
        sessionIdRef.current = getOrCreateSessionId();
      }
      if (!session) {
        void loadHistory(sessionIdRef.current);
      }
    }
  };

  // Пока чат открыт и диалог переведён на живого менеджера — опрашиваем новые ответы каждые 3.5 секунды
  useEffect(() => {
    if (!open || !session || session.mode !== "human") return;
    const sid = session.id;
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/chat?sessionId=${encodeURIComponent(sid)}`);
        if (!res.ok) return;
        const data = (await res.json()) as { session?: ChatSession; messages?: ChatMessage[] };
        if (data.session) setSession(data.session);
        if (data.messages) {
          setMessages((prev) => {
            if (data.messages!.length > prev.length) {
              scrollToBottom();
            }
            return data.messages!;
          });
        }
      } catch {
        // Тихо пропускаем временную ошибку сети при автообновлении
      }
    }, 3500);

    return () => clearInterval(interval);
  }, [open, session]);

  const sendMessage = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || sending) return;
    if (!sessionIdRef.current) sessionIdRef.current = getOrCreateSessionId();

    setSending(true);
    setError(null);
    if (!textOverride) setInput("");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: sessionIdRef.current,
          action: "message",
          text,
          page: pathname,
        }),
      });
      const data = (await res.json()) as {
        session?: ChatSession;
        messages?: ChatMessage[];
        suggestHuman?: boolean;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error ?? "Не удалось отправить сообщение");
        if (!textOverride) setInput(text);
      } else {
        if (data.session) setSession(data.session);
        if (data.messages) setMessages(data.messages);
        if (data.suggestHuman && data.session?.mode === "bot") {
          setShowHandoff(true);
        }
        scrollToBottom();
      }
    } catch {
      setError("Ошибка сети при отправке сообщения");
      if (!textOverride) setInput(text);
    } finally {
      setSending(false);
    }
  };

  const handleConnectHuman = async (event: React.FormEvent) => {
    event.preventDefault();
    if (sending) return;
    if (!sessionIdRef.current) sessionIdRef.current = getOrCreateSessionId();

    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: sessionIdRef.current,
          action: "connect_human",
          name: visitorName,
          phone: visitorPhone,
          page: pathname,
        }),
      });
      const data = (await res.json()) as {
        session?: ChatSession;
        messages?: ChatMessage[];
        error?: string;
      };
      if (!res.ok) {
        setError(data.error ?? "Проверьте имя и номер телефона");
      } else {
        if (data.session) setSession(data.session);
        if (data.messages) setMessages(data.messages);
        setShowHandoff(false);
        scrollToBottom();
      }
    } catch {
      setError("Не удалось подключить консультанта");
    } finally {
      setSending(false);
    }
  };

  const isHuman = session?.mode === "human";
  const isClosed = session?.mode === "closed";

  return (
    <>
      {open ? (
        <section
          aria-label="Онлайн-чат УК Технопарк"
          className="fixed right-4 bottom-20 z-50 flex h-[520px] max-h-[76vh] w-[360px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-lg border border-line-strong bg-graphite-deep shadow-2xl"
        >
          {/* Шапка чата */}
          <header className="flex items-center justify-between border-b bg-graphite px-4 py-3">
            <div className="flex items-center gap-3">
              <span
                className={cn(
                  "grid size-9 place-items-center rounded-md",
                  isHuman ? "bg-emerald-500/15 text-emerald-400" : "bg-brand/15 text-brand",
                )}
              >
                {isHuman ? <Headset className="size-4" /> : <Bot className="size-4" />}
              </span>
              <div>
                <p className="text-sm font-medium leading-none">
                  {isHuman ? "Онлайн-консультант" : isClosed ? "Диалог завершён" : "Бот Технопарка"}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-steel">
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      isHuman ? "bg-emerald-400" : isClosed ? "bg-steel" : "bg-brand",
                    )}
                  />
                  {isHuman
                    ? "Менеджер подключён"
                    : isClosed
                      ? "Напишите, чтобы продолжить"
                      : "Отвечаю мгновенно"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Свернуть чат"
              className="grid size-8 place-items-center rounded-md text-steel transition-colors hover:bg-graphite-raised hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          </header>

          {/* Лента сообщений */}
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {loading ? (
              <div className="flex h-full items-center justify-center text-steel">
                <LoaderCircle className="size-5 animate-spin" />
              </div>
            ) : (
              messages.map((msg) => {
                const isVisitor = msg.sender === "visitor";
                return (
                  <div key={msg.id} className={cn("flex flex-col", isVisitor ? "items-end" : "items-start")}>
                    {!isVisitor ? (
                      <span className="mb-1 text-[0.6875rem] font-mono text-steel">
                        {msg.authorName || (msg.sender === "agent" ? "Менеджер" : "Бот")}
                      </span>
                    ) : null}
                    <div
                      className={cn(
                        "max-w-[85%] rounded-lg px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line",
                        isVisitor
                          ? "bg-brand text-white"
                          : msg.sender === "agent"
                            ? "border border-emerald-500/35 bg-emerald-500/10 text-foreground"
                            : "border border-line-strong bg-graphite text-foreground/95",
                      )}
                    >
                      {msg.body}
                    </div>
                  </div>
                );
              })
            )}

            {/* Быстрые кнопки, пока отвечает бот */}
            {!loading && session?.mode === "bot" && !showHandoff ? (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {QUICK_REPLIES.map((label) => (
                  <button
                    key={label}
                    type="button"
                    disabled={sending}
                    onClick={() => void sendMessage(label)}
                    className="rounded-md border border-line-strong bg-graphite px-2.5 py-1.5 text-xs text-steel transition-colors hover:border-brand hover:text-foreground"
                  >
                    {label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setShowHandoff(true);
                    scrollToBottom();
                  }}
                  className="rounded-md border border-brand/50 bg-brand/15 px-2.5 py-1.5 text-xs font-medium text-brand transition-colors hover:bg-brand hover:text-white"
                >
                  Позвать менеджера
                </button>
              </div>
            ) : null}

            {/* Форма перевода на онлайн-консультанта */}
            {showHandoff && session?.mode !== "human" ? (
              <form
                onSubmit={handleConnectHuman}
                className="grid gap-2.5 rounded-lg border border-brand/40 bg-graphite p-3.5"
              >
                <p className="text-xs font-medium text-foreground">Подключить онлайн-консультанта</p>
                <p className="text-[0.75rem] leading-snug text-steel">
                  Оставьте контакты — менеджер ответит прямо здесь или перезвонит.
                </p>
                <Input
                  value={visitorName}
                  onChange={(e) => setVisitorName(e.target.value)}
                  placeholder="Ваше имя *"
                  required
                  className="h-9 rounded-md border-line-strong bg-graphite-deep/70 px-3 text-sm"
                />
                <Input
                  type="tel"
                  value={visitorPhone}
                  onChange={(e) => setVisitorPhone(e.target.value)}
                  placeholder="+7 900 000-00-00 *"
                  required
                  className="h-9 rounded-md border-line-strong bg-graphite-deep/70 px-3 text-sm"
                />
                <div className="flex gap-2">
                  <Button type="submit" size="sm" disabled={sending} className="flex-1">
                    {sending ? <LoaderCircle className="size-3.5 animate-spin" /> : "Позвать менеджера"}
                  </Button>
                  <Button type="button" variant="outline" size="sm" onClick={() => setShowHandoff(false)}>
                    Отмена
                  </Button>
                </div>
              </form>
            ) : null}

            {error ? (
              <p className="rounded-md border border-brand/40 bg-brand/10 px-3 py-2 text-xs text-brand">{error}</p>
            ) : null}

            <div ref={listEndRef} />
          </div>

          {/* Поле ввода */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
            className="flex items-center gap-2 border-t bg-graphite p-3"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isHuman ? "Сообщение менеджеру…" : "Задайте вопрос…"}
              disabled={sending}
              className="h-10 flex-1 rounded-md border-line-strong bg-graphite-deep/70 px-3 text-sm focus-visible:border-brand focus-visible:ring-0"
            />
            <Button type="submit" size="icon-lg" disabled={sending || !input.trim()} aria-label="Отправить">
              {sending ? <LoaderCircle className="size-4 animate-spin" /> : <Send className="size-4" />}
            </Button>
          </form>
        </section>
      ) : null}

      {/* Плавающая кнопка открытия чата */}
      <button
        type="button"
        onClick={handleOpen}
        aria-label={open ? "Закрыть чат" : "Открыть чат с консультантом"}
        className="fixed right-5 bottom-5 z-40 flex h-13 items-center gap-2.5 rounded-full border border-brand/70 bg-brand px-4 text-sm font-medium text-white shadow-xl transition-transform duration-200 hover:scale-105 hover:bg-brand-hover"
      >
        {open ? <X className="size-5" /> : <MessageCircle className="size-5" />}
        <span className="hidden sm:inline">{open ? "Свернуть" : "Онлайн-чат"}</span>
      </button>
    </>
  );
}
