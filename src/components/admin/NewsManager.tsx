"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ExternalLink, Pencil, Plus, Save, Trash2, Upload, X } from "lucide-react";

import { deleteNewsAction, saveNewsAction } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { NewsItem } from "@/data/news";
import type { NewsRecord } from "@/lib/repository";
import { cn } from "@/lib/utils";

const CATEGORIES: NewsItem["category"][] = ["Новости", "События", "Арендаторам"];

const PRESET_IMAGES = [
  { label: "Конференц-зал", value: "/images/floor4/conference-1.jpg" },
  { label: "Событие в зале", value: "/images/floor4/conference-2.jpg" },
  { label: "Склады", value: "/images/warehouse/sklad-3.jpg" },
  { label: "Офисы", value: "/images/offices/large-3.jpg" },
  { label: "Здание / новости", value: "/images/news-1.jpg" },
];

type DraftForm = {
  id?: number;
  title: string;
  slug: string;
  date: string;
  category: NewsItem["category"];
  excerpt: string;
  image: string;
  bodyText: string;
  published: boolean;
};

function emptyDraft(): DraftForm {
  return {
    title: "",
    slug: "",
    date: new Date().toISOString().slice(0, 10),
    category: "Новости",
    excerpt: "",
    image: "/images/news-1.jpg",
    bodyText: "",
    published: true,
  };
}

function fromRecord(item: NewsRecord): DraftForm {
  return {
    id: item.id,
    title: item.title,
    slug: item.slug,
    date: item.date,
    category: item.category,
    excerpt: item.excerpt,
    image: item.image,
    bodyText: item.body.join("\n\n"),
    published: item.published,
  };
}

const inputClass = "h-10 rounded-md border-line-strong bg-graphite-deep/70 px-3 text-sm";

export function NewsManager({ items }: { items: NewsRecord[] }) {
  const [filter, setFilter] = useState<"all" | "published" | "draft">("all");
  const [editing, setEditing] = useState<DraftForm | null>(null);
  const [uploading, setUploading] = useState(false);
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const filtered = items.filter((item) => {
    if (filter === "published") return item.published;
    if (filter === "draft") return !item.published;
    return true;
  });

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !editing) return;
    setUploading(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setFeedback({ type: "err", text: data.error ?? "Не удалось загрузить файл" });
      } else {
        setEditing({ ...editing, image: data.url });
        setFeedback({ type: "ok", text: "Изображение загружено" });
      }
    } catch {
      setFeedback({ type: "err", text: "Ошибка при загрузке изображения" });
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    if (!editing) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await saveNewsAction(editing);
      if (res.ok) {
        setFeedback({ type: "ok", text: res.message ?? "Сохранено" });
        setEditing(null);
      } else {
        setFeedback({ type: "err", text: res.error });
      }
    });
  };

  const handleDelete = (item: NewsRecord) => {
    if (!confirm(`Удалить новость «${item.title}»?`)) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteNewsAction(item.id);
      if (res.ok) {
        setFeedback({ type: "ok", text: res.message ?? "Новость удалена" });
        if (editing?.id === item.id) setEditing(null);
      } else {
        setFeedback({ type: "err", text: res.error });
      }
    });
  };

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["all", `Все (${items.length})`],
              ["published", `Опубликовано (${items.filter((i) => i.published).length})`],
              ["draft", `Черновики (${items.filter((i) => !i.published).length})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={cn(
                "h-9 rounded-md border px-3 text-sm transition-colors",
                filter === key ? "border-brand bg-brand text-white" : "border-line-strong text-steel hover:text-foreground",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <Button type="button" onClick={() => setEditing(emptyDraft())}>
          <Plus className="mr-1.5 size-4" /> Добавить новость
        </Button>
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

      {editing ? (
        <form onSubmit={handleSave} className="rounded-lg border border-brand/40 bg-graphite p-5 sm:p-6">
          <div className="flex items-center justify-between border-b pb-4">
            <h2 className="text-lg font-medium">{editing.id ? "Редактирование новости" : "Новая новость"}</h2>
            <Button type="button" variant="ghost" size="icon" onClick={() => setEditing(null)} aria-label="Закрыть">
              <X className="size-4" />
            </Button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="grid gap-1.5 sm:col-span-2">
              <Label className="text-xs text-steel">Заголовок *</Label>
              <Input
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                placeholder="Открытие нового зала..."
                required
                className={inputClass}
              />
            </div>

            <div className="grid gap-1.5">
              <Label className="text-xs text-steel">Категория</Label>
              <select
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value as NewsItem["category"] })}
                className="h-10 rounded-md border border-line-strong bg-graphite-deep/70 px-3 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-1.5">
              <Label className="text-xs text-steel">Дата публикации</Label>
              <Input
                type="date"
                value={editing.date}
                onChange={(e) => setEditing({ ...editing, date: e.target.value })}
                required
                className={inputClass}
              />
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label className="text-xs text-steel">Анонс (краткое описание) *</Label>
              <Textarea
                value={editing.excerpt}
                onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
                placeholder="1–2 предложения для карточки в списке новостей"
                required
                className="min-h-20 rounded-md border-line-strong bg-graphite-deep/70 p-3 text-sm"
              />
            </div>

            <div className="grid gap-1.5">
              <Label className="text-xs text-steel">Обложка новости</Label>
              <div className="flex gap-2">
                <Input
                  value={editing.image}
                  onChange={(e) => setEditing({ ...editing, image: e.target.value })}
                  placeholder="/images/news-1.jpg"
                  className={cn(inputClass, "flex-1")}
                />
                <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-md border border-line-strong bg-graphite-deep px-3 text-xs font-medium hover:border-brand">
                  <Upload className="size-3.5" />
                  {uploading ? "Загрузка…" : "Загрузить"}
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleUpload} className="sr-only" />
                </label>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {PRESET_IMAGES.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => setEditing({ ...editing, image: preset.value })}
                    className={cn(
                      "rounded-sm border px-2 py-0.5 text-xs transition-colors",
                      editing.image === preset.value
                        ? "border-brand text-brand"
                        : "border-line-strong text-steel hover:text-foreground",
                    )}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 grid gap-1.5">
            <Label className="text-xs text-steel">Текст статьи * (разделяйте абзацы пустой строкой)</Label>
            <Textarea
              value={editing.bodyText}
              onChange={(e) => setEditing({ ...editing, bodyText: e.target.value })}
              placeholder="Первый абзац новости...&#10;&#10;Второй абзац..."
              required
              className="min-h-44 rounded-md border-line-strong bg-graphite-deep/70 p-3 text-sm leading-relaxed"
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t pt-4">
            <label className="flex cursor-pointer items-center gap-2.5 text-sm">
              <input
                type="checkbox"
                checked={editing.published}
                onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
                className="size-4 accent-[var(--brand)]"
              />
              Опубликовать на сайте сразу
            </label>

            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                Отмена
              </Button>
              <Button type="submit" disabled={pending || uploading}>
                <Save className="mr-1.5 size-4" />
                {editing.id ? "Сохранить изменения" : "Создать новость"}
              </Button>
            </div>
          </div>
        </form>
      ) : null}

      <div className="grid gap-3">
        {filtered.map((item) => (
          <article
            key={item.id}
            className="flex flex-col justify-between gap-4 rounded-lg border bg-graphite p-4 sm:flex-row sm:items-center"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-steel">
                <span className="text-brand">{item.category}</span>
                <span>·</span>
                <span>{item.date}</span>
                <span>·</span>
                <span
                  className={cn(
                    "rounded-sm px-1.5 py-0.5",
                    item.published ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/15 text-amber-300",
                  )}
                >
                  {item.published ? "Опубликовано" : "Черновик"}
                </span>
              </div>
              <h3 className="mt-1.5 text-base font-medium">{item.title}</h3>
              <p className="mt-1 line-clamp-2 text-sm text-steel">{item.excerpt}</p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {item.published ? (
                <Button asChild variant="outline" size="sm">
                  <Link href={`/news/${item.slug}`} target="_blank">
                    <ExternalLink className="size-3.5" />
                  </Link>
                </Button>
              ) : null}
              <Button type="button" variant="outline" size="sm" onClick={() => setEditing(fromRecord(item))}>
                <Pencil className="mr-1.5 size-3.5" /> Изменить
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                disabled={pending}
                onClick={() => handleDelete(item)}
                aria-label="Удалить новость"
              >
                <Trash2 className="size-3.5 text-brand" />
              </Button>
            </div>
          </article>
        ))}
        {filtered.length === 0 ? (
          <p className="rounded-lg border border-dashed border-line-strong p-8 text-center text-sm text-steel">
            В этом разделе пока нет новостей.
          </p>
        ) : null}
      </div>
    </div>
  );
}
