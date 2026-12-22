import type { Metadata } from "next";

import { AdminShell } from "@/components/admin/AdminShell";
import { LeadsManager } from "@/components/admin/LeadsManager";
import { requireSection } from "@/lib/auth";
import { getDashboardSummary, listLeads } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Заявки с сайта",
  robots: { index: false, follow: false },
};

export default async function AdminLeadsPage() {
  const user = await requireSection("leads");
  const leads = listLeads();
  const summary = getDashboardSummary();

  return (
    <AdminShell user={user} badges={{ pendingBookings: summary.pendingBookings, newLeads: summary.newLeads, unreadChats: summary.unreadChats }}>
      <div className="border-b pb-6">
        <p className="type-eyebrow text-brand">Обращения</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Заявки с сайта</h1>
        <p className="mt-1 text-sm text-steel">
          Все обращения с формы обратной связи сохраняются здесь автоматически, в дополнение к Telegram и почте.
        </p>
      </div>
      <div className="mt-6">
        <LeadsManager leads={leads} />
      </div>
    </AdminShell>
  );
}
