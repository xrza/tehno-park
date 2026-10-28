"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

const STORAGE_KEY = "cookie-notice-accepted";

/** Уведомление об использовании cookie. Показывается, пока посетитель его не закроет. */
export function CookieNotice() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      // Читаем после монтирования, чтобы серверная и клиентская разметка совпадали
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setVisible(localStorage.getItem(STORAGE_KEY) !== "1");
    } catch {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  const accept = () => {
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Хранилище недоступно (приватный режим) — просто скрываем до перезагрузки
    }
    setVisible(false);
  };

  return (
    <div
      role="region"
      aria-label="Уведомление о cookie"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-3xl flex-col gap-4 rounded-lg border border-line-strong bg-graphite/95 p-5 shadow-2xl backdrop-blur-md sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="text-sm leading-relaxed text-steel">
        Сайт использует файлы cookie, в том числе сервисов Яндекса, чтобы работать корректно. Подробнее — в{" "}
        <Link href="/cookies" className="text-foreground underline underline-offset-2 hover:text-brand">
          политике cookie
        </Link>
        .
      </p>
      <Button size="lg" onClick={accept} className="shrink-0">
        Понятно
      </Button>
    </div>
  );
}
