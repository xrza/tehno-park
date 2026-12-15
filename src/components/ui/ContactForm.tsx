"use client";

import { useActionState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, CircleCheck, LoaderCircle } from "lucide-react";

import { sendContactRequest, type ContactState } from "@/app/actions/contact";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { topics } from "@/data/site";
import { cn } from "@/lib/utils";


const initialState: ContactState = { status: "idle" };

const fieldClass =
  "h-12 rounded-md border-line-strong bg-graphite-deep/60 px-4 text-base shadow-none transition-colors placeholder:text-steel/60 focus-visible:border-brand focus-visible:ring-0 aria-invalid:border-brand md:text-base";

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id} className="type-eyebrow text-xs font-normal text-steel">
        {label}
      </Label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-sm text-brand">
          {error}
        </p>
      ) : null}
    </div>
  );
}

type ContactFormProps = {
  defaultTopic?: string;
  defaultMessage?: string;
  className?: string;
};

export function ContactForm({ defaultTopic = "office", defaultMessage, className }: ContactFormProps) {
  const [state, formAction, pending] = useActionState(sendContactRequest, initialState);
  const pathname = usePathname();
  const values = state.values ?? {};
  const topic = values.topic || defaultTopic;

  if (state.status === "success") {
    return (
      <div className={cn("flex flex-col items-start gap-6 rounded-lg border border-brand/40 bg-brand/8 p-8 md:p-10", className)}>
        <CircleCheck className="size-10 text-brand" strokeWidth={1.5} />
        <div>
          <p className="type-h3">Спасибо!</p>
          <p className="mt-2 text-steel" role="status">
            {state.message}
          </p>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} noValidate className={cn("grid gap-6", className)}>
      <input type="hidden" name="page" value={pathname} />
      {/* Поле-ловушка для спам-ботов: скрыто от людей и от экранных дикторов */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Сайт
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <fieldset className="grid gap-3">
        <legend className="type-eyebrow mb-3 text-xs text-steel">Что вас интересует</legend>
        <div className="flex flex-wrap gap-2">
          {topics.map((item) => (
            <label key={item.value} className="cursor-pointer">
              <input
                type="radio"
                name="topic"
                value={item.value}
                defaultChecked={item.value === topic}
                className="peer sr-only"
              />
              <span className="inline-flex h-10 items-center rounded-md border border-line-strong px-4 text-sm transition-colors peer-checked:border-brand peer-checked:bg-brand peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-brand/50 hover:border-white/40">
                {item.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-6 md:grid-cols-2">
        <Field id="name" label="Имя *" error={state.errors?.name}>
          <Input
            id="name"
            name="name"
            defaultValue={values.name}
            autoComplete="name"
            placeholder="Как к вам обращаться"
            aria-invalid={Boolean(state.errors?.name)}
            aria-describedby={state.errors?.name ? "name-error" : undefined}
            className={fieldClass}
          />
        </Field>
        <Field id="phone" label="Телефон *" error={state.errors?.phone}>
          <Input
            id="phone"
            name="phone"
            defaultValue={values.phone}
            type="tel"
            autoComplete="tel"
            placeholder="+7 900 000-00-00"
            aria-invalid={Boolean(state.errors?.phone)}
            aria-describedby={state.errors?.phone ? "phone-error" : undefined}
            className={fieldClass}
          />
        </Field>
        <Field id="email" label="E-mail">
          <Input id="email" name="email" defaultValue={values.email} type="email" autoComplete="email" placeholder="mail@company.ru" className={fieldClass} />
        </Field>
        <Field id="company" label="Компания">
          <Input id="company" name="company" defaultValue={values.company} autoComplete="organization" placeholder="Название компании" className={fieldClass} />
        </Field>
      </div>

      <Field id="message" label="Комментарий">
        <Textarea
          id="message"
          name="message"
          defaultValue={values.message ?? defaultMessage}
          placeholder="Площадь, сроки, особенности — всё, что поможет подобрать вариант"
          className={cn(fieldClass, "min-h-32 resize-none py-3")}
        />
      </Field>

      <div className="grid gap-2">
        <label className="flex cursor-pointer items-start gap-3 text-sm text-steel">
          <input
            type="checkbox"
            name="consent"
            defaultChecked={values.consent === "on"}
            className="mt-0.5 size-4 shrink-0 accent-[var(--brand)]"
          />
          <span>
            Даю{" "}
            <Link href="/consent" target="_blank" className="text-foreground underline underline-offset-2 hover:text-brand">
              согласие на обработку персональных данных
            </Link>{" "}
            и принимаю{" "}
            <Link href="/privacy" target="_blank" className="text-foreground underline underline-offset-2 hover:text-brand">
              политику конфиденциальности
            </Link>
          </span>
        </label>
        {state.errors?.consent ? <p className="text-sm text-brand">{state.errors.consent}</p> : null}
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-steel" aria-live="polite">
          {state.status === "error" ? state.message : "Ответим в течение рабочего дня"}
        </p>
        <Button type="submit" size="xl" disabled={pending} className="group w-full sm:w-auto">
          {pending ? "Отправляем…" : "Отправить заявку"}
          {pending ? (
            <LoaderCircle data-icon="inline-end" className="animate-spin" />
          ) : (
            <ArrowRight
              data-icon="inline-end"
              className="transition-transform duration-300 ease-soft group-hover:translate-x-1"
            />
          )}
        </Button>
      </div>
    </form>
  );
}
