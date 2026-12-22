import type { Metadata } from "next";

import { AdminShell } from "@/components/admin/AdminShell";
import { UsersManager } from "@/components/admin/UsersManager";
import { requireSection } from "@/lib/auth";
import { getDashboardSummary, listUsers } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Сотрудники и роли",
  robots: { index: false, follow: false },
};

export default async function AdminUsersPage() {
  const user = await requireSection("users");
  const users = listUsers();
  const summary = getDashboardSummary();

  return (
    <AdminShell user={user} badges={{ pendingBookings: summary.pendingBookings, newLeads: summary.newLeads, unreadChats: summary.unreadChats }}>
      <div className="border-b pb-6">
        <p className="type-eyebrow text-brand">Доступ</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Сотрудники и роли</h1>
        <p className="mt-1 text-sm text-steel">Управляйте учётными записями и правами доступа к разделам кабинета.</p>
      </div>
      <div className="mt-6">
        <UsersManager users={users} currentUserId={user.id} />
      </div>
    </AdminShell>
  );
}
