import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2, CalendarDays, Inbox, MessageSquare, Newspaper, Users } from "lucide-react";

import { AdminShell } from "@/components/admin/AdminShell";
import { requireUser } from "@/lib/auth";
import { formatRuDate } from "@/lib/booking-utils";
import { getDashboardSummary, listBookings, listLeads, listNews } from "@/lib/repository";
import { canAccess, ROLE_META } from "@/lib/roles";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Личный кабинет",
  robots: { index: false, follow: false },
};

export default async function AdminDashboardPage() {
  const user = await requireUser();
  const summary = getDashboardSummary();
  const recentBookings = canAccess(user.role, "calendar") ? listBookings().slice(0, 5) : [];
  const recentLeads = canAccess(user.role, "leads") ? listLeads().slice(0, 5) : [];
  const recentNews = canAccess(user.role, "news") ? listNews().slice(0, 5) : [];

  return (
    <AdminShell
      user={user}
      badges={{ pendingBookings: summary.pendingBookings, newLeads: summary.newLeads, unreadChats: summary.unreadChats }}
    >
      <div className="flex flex-col justify-between gap-4 border-b pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="type-eyebrow text-brand">{ROLE_META[user.role].label}</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Здравствуйте, {user.name}</h1>
          <p className="mt-1 text-sm text-steel">{ROLE_META[user.role].description}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {canAccess(user.role, "chats") ? (
          <Link
            href="/admin/chats"
            className="group rounded-lg border bg-graphite p-5 transition-colors hover:border-brand/60"
          >
            <div className="flex items-center justify-between text-steel">
              <span className="type-eyebrow">Онлайн-чат</span>
              <MessageSquare className="size-4 text-brand" />
            </div>
            <p className="mt-4 font-mono text-3xl font-semibold">{summary.unreadChats}</p>
            <p className="mt-1 text-sm text-steel">
              непрочитанных · активных {summary.activeChats}
            </p>
          </Link>
        ) : null}

        {canAccess(user.role, "calendar") ? (
          <Link
            href="/admin/calendar"
            className="group rounded-lg border bg-graphite p-5 transition-colors hover:border-brand/60"
          >
            <div className="flex items-center justify-between text-steel">
              <span className="type-eyebrow">Бронирования</span>
              <CalendarDays className="size-4 text-brand" />
            </div>
            <p className="mt-4 font-mono text-3xl font-semibold">{summary.pendingBookings}</p>
            <p className="mt-1 text-sm text-steel">
              ожидают подтверждения · подтверждено {summary.confirmedBookings}
            </p>
          </Link>
        ) : null}

        {canAccess(user.role, "leads") ? (
          <Link
            href="/admin/leads"
            className="group rounded-lg border bg-graphite p-5 transition-colors hover:border-brand/60"
          >
            <div className="flex items-center justify-between text-steel">
              <span className="type-eyebrow">Заявки</span>
              <Inbox className="size-4 text-brand" />
            </div>
            <p className="mt-4 font-mono text-3xl font-semibold">{summary.newLeads}</p>
            <p className="mt-1 text-sm text-steel">новых · всего {summary.totalLeads}</p>
          </Link>
        ) : null}

        {canAccess(user.role, "spaces") ? (
          <Link
            href="/admin/spaces"
            className="group rounded-lg border bg-graphite p-5 transition-colors hover:border-brand/60"
          >
            <div className="flex items-center justify-between text-steel">
              <span className="type-eyebrow">Помещения</span>
              <Building2 className="size-4 text-brand" />
            </div>
            <p className="mt-4 font-mono text-3xl font-semibold">
              {summary.availableSpaces}/{summary.totalSpaces}
            </p>
            <p className="mt-1 text-sm text-steel">свободно к аренде</p>
          </Link>
        ) : null}

        {canAccess(user.role, "news") ? (
          <Link
            href="/admin/news"
            className="group rounded-lg border bg-graphite p-5 transition-colors hover:border-brand/60"
          >
            <div className="flex items-center justify-between text-steel">
              <span className="type-eyebrow">Новости</span>
              <Newspaper className="size-4 text-brand" />
            </div>
            <p className="mt-4 font-mono text-3xl font-semibold">{summary.publishedNews}</p>
            <p className="mt-1 text-sm text-steel">опубликовано · черновиков {summary.draftNews}</p>
          </Link>
        ) : null}

        {canAccess(user.role, "users") ? (
          <Link
            href="/admin/users"
            className="group rounded-lg border bg-graphite p-5 transition-colors hover:border-brand/60"
          >
            <div className="flex items-center justify-between text-steel">
              <span className="type-eyebrow">Сотрудники</span>
              <Users className="size-4 text-brand" />
            </div>
            <p className="mt-4 font-mono text-3xl font-semibold">{summary.usersCount}</p>
            <p className="mt-1 text-sm text-steel">активных учётных записей</p>
          </Link>
        ) : null}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {canAccess(user.role, "calendar") ? (
          <section className="rounded-lg border bg-graphite p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium">Ближайшие бронирования</h2>
              <Link href="/admin/calendar" className="inline-flex items-center gap-1 text-sm text-brand hover:underline">
                Открыть календарь <ArrowRight className="size-3.5" />
              </Link>
            </div>
            {recentBookings.length === 0 ? (
              <p className="mt-4 text-sm text-steel">Пока нет записей в календаре.</p>
            ) : (
              <ul className="mt-4 divide-y divide-line">
                {recentBookings.map((b) => (
                  <li key={b.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                    <div className="min-w-0">
                      <p className="truncate font-medium">
                        {b.spaceTitle} · {b.customerName}
                      </p>
                      <p className="font-mono text-xs text-steel">
                        {formatRuDate(b.startDate)}
                        {b.startTime ? `, ${b.startTime}–${b.endTime}` : ` — ${formatRuDate(b.endDate)}`}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-sm border px-2 py-0.5 font-mono text-xs">
                      {b.status === "pending" ? "Ожидает" : b.status === "confirmed" ? "Подтверждено" : "Отменено"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : null}

        {canAccess(user.role, "leads") ? (
          <section className="rounded-lg border bg-graphite p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium">Последние заявки с сайта</h2>
              <Link href="/admin/leads" className="inline-flex items-center gap-1 text-sm text-brand hover:underline">
                Все заявки <ArrowRight className="size-3.5" />
              </Link>
            </div>
            {recentLeads.length === 0 ? (
              <p className="mt-4 text-sm text-steel">Заявок пока нет — все новые обращения с сайта появятся здесь.</p>
            ) : (
              <ul className="mt-4 divide-y divide-line">
                {recentLeads.map((lead) => (
                  <li key={lead.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                    <div className="min-w-0">
                      <p className="truncate font-medium">
                        {lead.name} · <span className="font-mono text-steel">{lead.phone}</span>
                      </p>
                      <p className="truncate text-xs text-steel">{lead.message || lead.topic}</p>
                    </div>
                    <span className="shrink-0 rounded-sm border px-2 py-0.5 font-mono text-xs">
                      {lead.status === "new" ? "Новая" : lead.status === "in_progress" ? "В работе" : "Закрыта"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : null}

        {canAccess(user.role, "news") && !canAccess(user.role, "leads") ? (
          <section className="rounded-lg border bg-graphite p-5 lg:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium">Последние новости</h2>
              <Link href="/admin/news" className="inline-flex items-center gap-1 text-sm text-brand hover:underline">
                Управлять новостями <ArrowRight className="size-3.5" />
              </Link>
            </div>
            <ul className="mt-4 divide-y divide-line">
              {recentNews.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{item.title}</p>
                    <p className="font-mono text-xs text-steel">
                      {item.category} · {item.date}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-sm border px-2 py-0.5 font-mono text-xs">
                    {item.published ? "Опубликовано" : "Черновик"}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </AdminShell>
  );
}
