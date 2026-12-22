import type { Metadata } from "next";

import { AdminShell } from "@/components/admin/AdminShell";
import { ChatsManager } from "@/components/admin/ChatsManager";
import { requireSection } from "@/lib/auth";
import { getDashboardSummary, listAdminChatSessions } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Чат с клиентами",
  robots: { index: false, follow: false },
};

export default async function AdminChatsPage() {
  const user = await requireSection("chats");
  const sessions = listAdminChatSessions();
  const summary = getDashboardSummary();

  return (
    <AdminShell
      user={user}
      badges={{
        pendingBookings: summary.pendingBookings,
        newLeads: summary.newLeads,
        unreadChats: summary.unreadChats,
      }}
    >
      <div className="border-b pb-6">
        <p className="type-eyebrow text-brand">Онлайн-консультант</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Чат с клиентами</h1>
        <p className="mt-1 text-sm text-steel">
          Сначала посетителям отвечает бот. Когда клиент просит менеджера или вы нажимаете «Подключиться», переписка идёт напрямую здесь.
        </p>
      </div>
      <div className="mt-6">
        <ChatsManager initialSessions={sessions} />
      </div>
    </AdminShell>
  );
}
