import type { Metadata } from "next";

import { AdminShell } from "@/components/admin/AdminShell";
import { CalendarManager } from "@/components/admin/CalendarManager";
import { requireSection } from "@/lib/auth";
import { getDashboardSummary, listBookableSpaces, listBookings } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Календарь бронирований",
  robots: { index: false, follow: false },
};

export default async function AdminCalendarPage() {
  const user = await requireSection("calendar");
  const spaces = listBookableSpaces();
  const bookings = listBookings();
  const summary = getDashboardSummary();

  return (
    <AdminShell user={user} badges={{ pendingBookings: summary.pendingBookings, newLeads: summary.newLeads, unreadChats: summary.unreadChats }}>
      <div className="border-b pb-6">
        <p className="type-eyebrow text-brand">Расписание</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          Календарь конференц-зала, переговорной и номеров
        </h1>
        <p className="mt-1 text-sm text-steel">
          Подтверждайте заявки клиентов, добавляйте брони вручную и закрывайте даты. Подтверждённые записи сразу отображаются как занятые на сайте.
        </p>
      </div>
      <div className="mt-6">
        <CalendarManager spaces={spaces} bookings={bookings} />
      </div>
    </AdminShell>
  );
}
