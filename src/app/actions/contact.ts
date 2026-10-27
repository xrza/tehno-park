"use server";

export type ContactState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Partial<Record<"name" | "phone" | "consent", string>>;
  /** Введённые значения — чтобы форма не очищалась при ошибке. */
  values?: Record<string, string>;
};

export async function sendContactRequest(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const values = Object.fromEntries(
    ["name", "phone", "email", "company", "topic", "message"].map((key) => [key, String(formData.get(key) ?? "").trim()]),
  );
  const { name, phone } = values;
  const consent = formData.get("consent") === "on";

  const errors: ContactState["errors"] = {};
  if (name.length < 2) errors.name = "Укажите, как к вам обращаться";
  if (phone.replace(/\D/g, "").length < 10) errors.phone = "Проверьте номер телефона";
  if (!consent) errors.consent = "Нужно согласие на обработку данных";

  if (Object.keys(errors).length > 0) {
    return { status: "error", message: "Проверьте поля формы", errors, values };
  }

  // TODO: отправка заявки в Telegram-бот / CRM / на почту менеджера.
  console.info("[contact] новая заявка", values);

  return { status: "success", message: "Заявка отправлена. Менеджер свяжется с вами в течение рабочего дня." };
}
