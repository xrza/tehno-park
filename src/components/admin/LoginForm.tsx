"use client";

import { useActionState } from "react";
import Link from "next/link";
import { ArrowLeft, LoaderCircle, Lock } from "lucide-react";

import { loginAction, type LoginState } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: LoginState = {};

const fieldClass =
  "h-12 rounded-md border-line-strong bg-graphite-deep/70 px-4 text-base shadow-none focus-visible:border-brand focus-visible:ring-0";

export function LoginForm({ showDemoAccounts }: { showDemoAccounts: boolean }) {
  const [state, action, pending] = useActionState(loginAction, initialState);

  return (
    <div className="flex min-h-screen items-center justify-center bg-graphite-deep bg-blueprint p-4">
      <div className="w-full max-w-md rounded-lg border bg-graphite p-6 sm:p-8">
        <Link
          href="/"
          className="type-eyebrow inline-flex items-center gap-2 text-steel transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" /> Вернуться на сайт
        </Link>

        <div className="mt-6 flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-md bg-brand/15 text-brand">
            <Lock className="size-5" />
          </span>
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Личный кабинет</h1>
            <p className="text-sm text-steel">УК Технопарк · вход для сотрудников</p>
          </div>
        </div>

        <form action={action} className="mt-8 grid gap-5">
          <div className="grid gap-2">
            <Label htmlFor="email" className="type-eyebrow text-xs font-normal text-steel">
              E-mail
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              defaultValue={state.email ?? ""}
              placeholder="admin@tehnopark.local"
              className={fieldClass}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="password" className="type-eyebrow text-xs font-normal text-steel">
              Пароль
            </Label>
            <Input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••"
              className={fieldClass}
            />
          </div>

          {state.error ? (
            <p className="rounded-md border border-brand/40 bg-brand/10 px-3 py-2 text-sm text-brand" role="alert">
              {state.error}
            </p>
          ) : null}

          <Button type="submit" size="xl" disabled={pending} className="w-full">
            {pending ? (
              <>
                Входим… <LoaderCircle className="ml-2 size-4 animate-spin" />
              </>
            ) : (
              "Войти в кабинет"
            )}
          </Button>
        </form>

        {showDemoAccounts ? (
          <div className="mt-8 rounded-md border border-line-strong bg-graphite-deep/70 p-4 text-xs text-steel">
            <p className="font-mono uppercase text-foreground">Тестовые аккаунты (для отладки)</p>
            <ul className="mt-2 grid gap-1.5 font-mono">
              <li>
                <span className="text-brand">Админ:</span> admin@tehnopark.local / Admin123!
              </li>
              <li>
                <span className="text-foreground">Менеджер:</span> manager@tehnopark.local / Manager123!
              </li>
              <li>
                <span className="text-foreground">Редактор:</span> editor@tehnopark.local / Editor123!
              </li>
            </ul>
          </div>
        ) : null}
      </div>
    </div>
  );
}
