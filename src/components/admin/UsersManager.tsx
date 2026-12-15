"use client";

import { useState, useTransition } from "react";
import { Plus, Save, Trash2 } from "lucide-react";

import { createUserAction, deleteUserAction, updateUserAction } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { UserRecord } from "@/lib/repository";
import { ROLE_META, type UserRole } from "@/lib/roles";

const inputClass = "h-10 rounded-md border-line-strong bg-graphite-deep/70 px-3 text-sm";

export function UsersManager({ users, currentUserId }: { users: UserRecord[]; currentUserId: number }) {
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [newEmail, setNewEmail] = useState("");
  const [newName, setNewName] = useState("");
  const [newRole, setNewRole] = useState<UserRole>("manager");
  const [newPassword, setNewPassword] = useState("");

  const handleCreate = (event: React.FormEvent) => {
    event.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await createUserAction({
        email: newEmail,
        name: newName,
        role: newRole,
        password: newPassword,
      });
      if (res.ok) {
        setFeedback({ type: "ok", text: res.message ?? "Сотрудник добавлен" });
        setNewEmail("");
        setNewName("");
        setNewPassword("");
      } else {
        setFeedback({ type: "err", text: res.error });
      }
    });
  };

  return (
    <div className="grid gap-8">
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

      <form onSubmit={handleCreate} className="rounded-lg border bg-graphite p-5">
        <h2 className="text-lg font-medium">Добавить сотрудника</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="grid gap-1.5">
            <Label className="text-xs text-steel">Имя</Label>
            <Input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Иван Петров" required className={inputClass} />
          </div>
          <div className="grid gap-1.5">
            <Label className="text-xs text-steel">E-mail (логин)</Label>
            <Input type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="ivan@tehnopark.ru" required className={inputClass} />
          </div>
          <div className="grid gap-1.5">
            <Label className="text-xs text-steel">Роль</Label>
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as UserRole)}
              className="h-10 rounded-md border border-line-strong bg-graphite-deep/70 px-3 text-sm"
            >
              {(Object.keys(ROLE_META) as UserRole[]).map((role) => (
                <option key={role} value={role}>
                  {ROLE_META[role].label}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-1.5">
            <Label className="text-xs text-steel">Пароль (от 6 символов)</Label>
            <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="••••••••" required className={inputClass} />
          </div>
        </div>
        <Button type="submit" disabled={pending} className="mt-4">
          <Plus className="mr-1.5 size-4" /> Добавить
        </Button>
      </form>

      <div className="grid gap-4">
        {users.map((u) => (
          <UserRow key={u.id} user={u} isSelf={u.id === currentUserId} onFeedback={setFeedback} />
        ))}
      </div>
    </div>
  );
}

function UserRow({
  user,
  isSelf,
  onFeedback,
}: {
  user: UserRecord;
  isSelf: boolean;
  onFeedback: (fb: { type: "ok" | "err"; text: string } | null) => void;
}) {
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState(user.name);
  const [role, setRole] = useState<UserRole>(user.role);
  const [active, setActive] = useState(user.active);
  const [password, setPassword] = useState("");

  const handleSave = () => {
    onFeedback(null);
    startTransition(async () => {
      const res = await updateUserAction({ id: user.id, name, role, active, password });
      if (res.ok) {
        setPassword("");
        onFeedback({ type: "ok", text: res.message ?? "Сохранено" });
      } else {
        onFeedback({ type: "err", text: res.error });
      }
    });
  };

  const handleDelete = () => {
    if (!confirm(`Удалить сотрудника ${user.name}?`)) return;
    onFeedback(null);
    startTransition(async () => {
      const res = await deleteUserAction(user.id);
      if (res.ok) onFeedback({ type: "ok", text: res.message ?? "Удалено" });
      else onFeedback({ type: "err", text: res.error });
    });
  };

  return (
    <div className="rounded-lg border bg-graphite p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-sm text-foreground">
            {user.email} {isSelf ? <span className="ml-2 text-xs text-brand">(вы)</span> : null}
          </p>
          <p className="text-xs text-steel">{ROLE_META[role].description}</p>
        </div>
        <label className="flex items-center gap-2 text-sm text-steel">
          <input
            type="checkbox"
            checked={active}
            disabled={isSelf}
            onChange={(e) => setActive(e.target.checked)}
            className="size-4 accent-[var(--brand)]"
          />
          Активен
        </label>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Имя" className={inputClass} />
        <select
          value={role}
          disabled={isSelf}
          onChange={(e) => setRole(e.target.value as UserRole)}
          className="h-10 rounded-md border border-line-strong bg-graphite-deep/70 px-3 text-sm disabled:opacity-60"
        >
          {(Object.keys(ROLE_META) as UserRole[]).map((r) => (
            <option key={r} value={r}>
              {ROLE_META[r].label}
            </option>
          ))}
        </select>
        <Input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Новый пароль (необязательно)"
          className={inputClass}
        />
        <div className="flex gap-2">
          <Button type="button" onClick={handleSave} disabled={pending} className="flex-1">
            <Save className="mr-1.5 size-4" /> Сохранить
          </Button>
          {!isSelf ? (
            <Button type="button" variant="outline" size="icon" onClick={handleDelete} disabled={pending} aria-label="Удалить">
              <Trash2 className="size-4 text-brand" />
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
