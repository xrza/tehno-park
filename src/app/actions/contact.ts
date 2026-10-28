"use server";

import { notifyLead } from "@/lib/notify";

export type ContactState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Partial<Record<"name" | "phone" | "consent", string>>;
  /** Введённые значения — чтобы форма не очищалась при ошибке. */
  values?: Record<string, string>;
};

export async function sendContactRequest(_prev: ContactState, formData: FormData): Promise<ContactState> {
  // Скрытое поле-ловушка: люди его не видят и не заполняют, а спам-боты заполняют
  if (String(formData.get("website") ?? "").trim()) {
    return { status: "success", message: "Заявка отправлена. Менеджер свяжется с вами в течение рабочего дня." };
  }

  const values = Object.fromEntries(
    ["name", "phone", "email", "company", "topic", "message", "page"].map((key) => [key, String(formData.get(key) ?? "").trim().slice(0, 2000)]),
  );
  const { name, phone } = values;
  const consent = formData.get("consent") === "on";
  values.consent = consent ? "on" : "";

  const errors: ContactState["errors"] = {};
  if (name.length < 2) errors.name = "Укажите, как к вам обращаться";
  if (phone.replace(/\D/g, "").length < 10) errors.phone = "Проверьте номер телефона";
  if (!consent) errors.consent = "Нужно согласие на обработку данных";

  if (Object.keys(errors).length > 0) {
    return { status: "error", message: "Проверьте поля формы", errors, values };
  }

  const delivered = await notifyLead({
    name,
    phone,
    email: values.email,
    company: values.company,
    topic: values.topic,
    message: values.message,
    page: values.page,
  });

  if (!delivered) {
    return {
      status: "error",
      message: "Не удалось отправить заявку. Позвоните нам или попробуйте ещё раз через минуту.",
      values,
    };
  }

  return { status: "success", message: "Заявка отправлена. Менеджер свяжется с вами в течение рабочего дня." };
}
