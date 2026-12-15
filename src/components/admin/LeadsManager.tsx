"use client";

import { useState, useTransition } from "react";
import { Save, Trash2 } from "lucide-react";

import { deleteLeadAction, updateLeadAction } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { topics } from "@/data/site";
import type { LeadRecord, LeadStatus } from "@/lib/repository";
import { cn } from "@/lib/utils";

const STATUS_META: Record<LeadStatus, { label: string; style: string }> = {
  new: { label: "Новая", style: "bg-brand/20 text-brand border-brand/40" },
  in_progress: { label: "В работе", style: "bg-amber-500/15 text-amber-300 border-amber-500/40" },
  done: { label: "Обработана", style: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40" },
  cancelled: { label: "Отменена", style: "bg-graphite-deep text-steel border-line-strong" },
};

function topicLabel(value: string) {
  return topics.find((t) => t.value === value)?.label ?? value;
}

export function LeadsManager({ leads }: { leads: LeadRecord[] }) {
  const [filter, setFilter] = useState<LeadStatus | "all">("all");
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const filtered = leads.filter((l) => filter === "all" || l.status === filter);

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={cn(
            "h-9 rounded-md border px-3 text-sm transition-colors",
            filter === "all" ? "border-brand bg-brand text-white" : "border-line-strong text-steel hover:text-foreground",
          )}
        >
          Все ({leads.length})
        </button>
        {(Object.keys(STATUS_META) as LeadStatus[]).map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilter(status)}
            className={cn(
              "h-9 rounded-md border px-3 text-sm transition-colors",
              filter === status ? "border-brand bg-brand text-white" : "border-line-strong text-steel hover:text-foreground",
            )}
          >
            {STATUS_META[status].label} ({leads.filter((l) => l.status === status).length})
          </button>
        ))}
      </div>

      {feedback ? (
        <div
          className={
            feedback.type === "ok"
              ? "rounded-md border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300"
              : "rounded-md border border-brand/40 bg-brand/10 px-4 py-3 text-sm text-brand"
          }
        >
          {feedback.text}
        </div>
      ) : null}

      <div className="grid gap-4">
        {filtered.map((lead) => (
          <LeadRow key={lead.id} lead={lead} onFeedback={setFeedback} />
        ))}
        {filtered.length === 0 ? (
          <div className="rounded-lg border border-dashed border-line-strong p-10 text-center text-sm text-steel">
            Заявок в этом статусе пока нет.
          </div>
        ) : null}
      </div>
    </div>
  );
}

function LeadRow({
  lead,
  onFeedback,
}: {
  lead: LeadRecord;
  onFeedback: (fb: { type: "ok" | "err"; text: string } | null) => void;
}) {
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState<LeadStatus>(lead.status);
  const [note, setNote] = useState(lead.managerNote);

  const handleSave = () => {
    onFeedback(null);
    startTransition(async () => {
      const res = await updateLeadAction(lead.id, status, note);
      if (res.ok) onFeedback({ type: "ok", text: `Заявка #${lead.id} обновлена` });
      else onFeedback({ type: "err", text: res.error });
    });
  };

  const handleDelete = () => {
    if (!confirm(`Удалить заявку #${lead.id} от ${lead.name}?`)) return;
    onFeedback(null);
    startTransition(async () => {
      const res = await deleteLeadAction(lead.id);
      if (res.ok) onFeedback({ type: "ok", text: "Заявка удалена" });
      else onFeedback({ type: "err", text: res.error });
    });
  };

  return (
    <article className="rounded-lg border bg-graphite p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-steel">
            <span>#{lead.id}</span>
            <span>·</span>
            <span className="text-foreground">{topicLabel(lead.topic)}</span>
            <span>·</span>
            <span>{lead.createdAt.slice(0, 16)}</span>
            {lead.page ? (
              <>
                <span>·</span>
                <span>{lead.page}</span>
              </>
            ) : null}
          </div>
          <h3 className="mt-1.5 text-base font-medium">
            {lead.name}
            {lead.company ? <span className="ml-2 text-sm font-normal text-steel">({lead.company})</span> : null}
          </h3>
          <div className="mt-1 flex flex-wrap gap-4 font-mono text-sm">
            <a href={`tel:${lead.phone}`} className="text-brand hover:underline">
              {lead.phone}
            </a>
            {lead.email ? (
              <a href={`mailto:${lead.email}`} className="text-steel hover:text-foreground">
                {lead.email}
              </a>
            ) : null}
          </div>
          {lead.message ? <p className="mt-3 text-sm leading-relaxed text-foreground/85">{lead.message}</p> : null}
        </div>

        <span className={cn("rounded-sm border px-2.5 py-1 font-mono text-xs", STATUS_META[status].style)}>
          {STATUS_META[status].label}
        </span>
      </div>

      <div className="mt-4 flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as LeadStatus)}
          className="h-10 rounded-md border border-line-strong bg-graphite-deep/70 px-3 text-sm"
        >
          {(Object.keys(STATUS_META) as LeadStatus[]).map((s) => (
            <option key={s} value={s}>
              {STATUS_META[s].label}
            </option>
          ))}
        </select>

        <Input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Комментарий менеджера (виден только в кабинете)"
          className="h-10 flex-1 rounded-md border-line-strong bg-graphite-deep/70 px-3 text-sm"
        />

        <div className="flex gap-2">
          <Button type="button" onClick={handleSave} disabled={pending}>
            <Save className="mr-1.5 size-4" /> Сохранить
          </Button>
          <Button type="button" variant="outline" size="icon" onClick={handleDelete} disabled={pending} aria-label="Удалить">
            <Trash2 className="size-4 text-brand" />
          </Button>
        </div>
      </div>
    </article>
  );
}
