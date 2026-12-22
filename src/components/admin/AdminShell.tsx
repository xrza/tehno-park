"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  CalendarDays,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Newspaper,
  Users,
} from "lucide-react";

import { logoutAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { AuthUser } from "@/lib/auth";
import { canAccess, ROLE_META, type AdminSection } from "@/lib/roles";
import { cn } from "@/lib/utils";

const NAV_ITEMS: { section: AdminSection; label: string; href: string; icon: typeof LayoutDashboard }[] = [
  { section: "dashboard", label: "Обзор", href: "/admin", icon: LayoutDashboard },
  { section: "chats", label: "Чат с клиентами", href: "/admin/chats", icon: MessageSquare },
  { section: "calendar", label: "Календарь и брони", href: "/admin/calendar", icon: CalendarDays },
  { section: "leads", label: "Заявки с сайта", href: "/admin/leads", icon: Inbox },
  { section: "spaces", label: "Помещения и тарифы", href: "/admin/spaces", icon: Building2 },
  { section: "news", label: "Новости", href: "/admin/news", icon: Newspaper },
  { section: "users", label: "Сотрудники и роли", href: "/admin/users", icon: Users },
];

export function AdminShell({
  user,
  badges,
  children,
}: {
  user: AuthUser;
  badges?: { pendingBookings?: number; newLeads?: number; unreadChats?: number };
  children: ReactNode;
}) {
  const pathname = usePathname();
  const visibleItems = NAV_ITEMS.filter((item) => canAccess(user.role, item.section));

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  const badgeFor = (section: AdminSection) => {
    if (section === "chats" && badges?.unreadChats) return badges.unreadChats;
    if (section === "calendar" && badges?.pendingBookings) return badges.pendingBookings;
    if (section === "leads" && badges?.newLeads) return badges.newLeads;
    return 0;
  };

  const navList = (closeOnClick = false) => (
    <nav className="grid gap-1" aria-label="Разделы кабинета">
      {visibleItems.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href);
        const count = badgeFor(item.section);
        const linkEl = (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center justify-between gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-brand text-white"
                : "text-foreground/80 hover:bg-graphite-raised hover:text-foreground",
            )}
          >
            <span className="flex items-center gap-3">
              <Icon className="size-4 shrink-0" />
              {item.label}
            </span>
            {count > 0 ? (
              <span
                className={cn(
                  "rounded-sm px-1.5 py-0.5 font-mono text-xs",
                  active ? "bg-white/20 text-white" : "bg-brand/20 text-brand",
                )}
              >
                {count}
              </span>
            ) : null}
          </Link>
        );
        return closeOnClick ? (
          <SheetClose asChild key={item.href}>
            {linkEl}
          </SheetClose>
        ) : (
          linkEl
        );
      })}
    </nav>
  );

  const userFooter = (
    <div className="border-t pt-4">
      <div className="rounded-md border bg-graphite-deep p-3">
        <p className="truncate text-sm font-medium">{user.name}</p>
        <p className="truncate text-xs text-steel">{user.email}</p>
        <p className="mt-2 inline-block rounded-sm bg-brand/15 px-2 py-0.5 font-mono text-[0.6875rem] uppercase text-brand">
          {ROLE_META[user.role].label}
        </p>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button asChild variant="outline" size="sm" className="w-full">
          <Link href="/" target="_blank">
            На сайт
            <ExternalLink className="ml-1 size-3.5" />
          </Link>
        </Button>
        <form action={logoutAction}>
          <Button type="submit" variant="outline" size="sm" className="w-full text-steel hover:text-brand">
            Выйти
            <LogOut className="ml-1 size-3.5" />
          </Button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-graphite-deep">
      <aside className="hidden w-72 shrink-0 flex-col justify-between border-r bg-graphite p-5 lg:flex">
        <div>
          <Link href="/admin" className="mb-8 flex items-center gap-3">
            <span className="grid size-9 grid-cols-2 gap-0.5 p-1.5 ring-1 ring-line-strong" aria-hidden="true">
              <span className="bg-brand" />
              <span className="bg-steel/50" />
              <span className="bg-steel/50" />
              <span className="bg-steel/50" />
            </span>
            <span className="leading-none">
              <span className="block font-mono text-[0.6875rem] tracking-[0.2em] text-steel">КАБИНЕТ</span>
              <span className="mt-1 block text-base font-semibold tracking-[0.08em] uppercase">Технопарк</span>
            </span>
          </Link>
          {navList(false)}
        </div>
        {userFooter}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-graphite/95 px-4 backdrop-blur lg:hidden">
          <Link href="/admin" className="font-semibold tracking-wider uppercase">
            Кабинет <span className="text-brand">Технопарк</span>
          </Link>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" aria-label="Открыть меню кабинета">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex w-72 flex-col justify-between bg-graphite p-5">
              <div>
                <SheetTitle className="type-eyebrow mb-6 text-steel">Личный кабинет</SheetTitle>
                {navList(true)}
              </div>
              {userFooter}
            </SheetContent>
          </Sheet>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
