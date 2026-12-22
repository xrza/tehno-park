import type { Metadata } from "next";

import { AdminShell } from "@/components/admin/AdminShell";
import { NewsManager } from "@/components/admin/NewsManager";
import { requireSection } from "@/lib/auth";
import { getDashboardSummary, listNews } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Управление новостями",
  robots: { index: false, follow: false },
};

export default async function AdminNewsPage() {
  const user = await requireSection("news");
  const items = listNews({ onlyPublished: false });
  const summary = getDashboardSummary();

  return (
    <AdminShell user={user} badges={{ pendingBookings: summary.pendingBookings, newLeads: summary.newLeads, unreadChats: summary.unreadChats }}>
      <div className="border-b pb-6">
        <p className="type-eyebrow text-brand">Контент</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Новости и события</h1>
        <p className="mt-1 text-sm text-steel">
          Публикуйте новости, сохраняйте черновики и загружайте обложки — опубликованные статьи сразу появляются на сайте.
        </p>
      </div>
      <div className="mt-6">
        <NewsManager items={items} />
      </div>
    </AdminShell>
  );
}
