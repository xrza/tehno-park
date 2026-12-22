import type { Metadata } from "next";

import { AdminShell } from "@/components/admin/AdminShell";
import { SpacesManager } from "@/components/admin/SpacesManager";
import { requireSection } from "@/lib/auth";
import { getDashboardSummary, listSpaces } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Помещения и тарифы",
  robots: { index: false, follow: false },
};

export default async function AdminSpacesPage() {
  const user = await requireSection("spaces");
  const spaces = listSpaces();
  const summary = getDashboardSummary();

  return (
    <AdminShell user={user} badges={{ pendingBookings: summary.pendingBookings, newLeads: summary.newLeads, unreadChats: summary.unreadChats }}>
      <div className="border-b pb-6">
        <p className="type-eyebrow text-brand">Каталог</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Помещения и тарифы</h1>
        <p className="mt-1 text-sm text-steel">
          Меняйте ставки, статусы «Свободно / Занято», площади и параметры бронирования — изменения сразу видны на сайте.
        </p>
      </div>
      <div className="mt-6">
        <SpacesManager spaces={spaces} />
      </div>
    </AdminShell>
  );
}
