import "server-only";

import nodemailer from "nodemailer";

import { topics } from "@/data/site";

export type Lead = {
  name: string;
  phone: string;
  email: string;
  company: string;
  topic: string;
  message: string;
  page: string;
};

function topicLabel(value: string) {
  return topics.find((topic) => topic.value === value)?.label ?? "Другое";
}

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function leadLines(lead: Lead) {
  return [
    ["Тема", topicLabel(lead.topic)],
    ["Имя", lead.name],
    ["Телефон", lead.phone],
    ["E-mail", lead.email],
    ["Компания", lead.company],
    ["Комментарий", lead.message],
    ["Страница", lead.page],
  ].filter(([, value]) => value) as [string, string][];
}

/** Отправка заявки в Telegram-чат менеджеров. */
async function sendTelegram(lead: Lead) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return "skipped";

  const text = [
    "<b>Новая заявка с сайта</b>",
    "",
    ...leadLines(lead).map(([label, value]) => `<b>${label}:</b> ${escapeHtml(value)}`),
  ].join("\n");

  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML", disable_web_page_preview: true }),
  });
  if (!response.ok) throw new Error(`Telegram ${response.status}: ${await response.text()}`);
  return "sent";
}

/** Отправка копии заявки на почту через SMTP (например, Gmail с паролем приложения). */
async function sendEmail(lead: Lead) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, LEADS_EMAIL_TO } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !LEADS_EMAIL_TO) return "skipped";

  const port = Number(SMTP_PORT ?? 465);
  const transport = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });

  const lines = leadLines(lead);
  await transport.sendMail({
    from: `"Сайт УК Технопарк" <${SMTP_USER}>`,
    to: LEADS_EMAIL_TO,
    replyTo: lead.email || undefined,
    subject: `Заявка с сайта: ${topicLabel(lead.topic)} — ${lead.name}`,
    text: lines.map(([label, value]) => `${label}: ${value}`).join("\n"),
    html: `<h2>Новая заявка с сайта</h2><table>${lines
      .map(([label, value]) => `<tr><td><b>${label}</b></td><td>${escapeHtml(value)}</td></tr>`)
      .join("")}</table>`,
  });
  return "sent";
}

/**
 * Рассылает заявку во все настроенные каналы.
 * Возвращает true, если хотя бы один канал её доставил.
 */
export async function notifyLead(lead: Lead) {
  const results = await Promise.allSettled([sendTelegram(lead), sendEmail(lead)]);
  const delivered = results.some((result) => result.status === "fulfilled" && result.value === "sent");
  const configured = results.some((result) => !(result.status === "fulfilled" && result.value === "skipped"));

  results.forEach((result) => {
    if (result.status === "rejected") console.error("[contact] канал не доставил заявку:", result.reason);
  });

  if (!configured) {
    // Ни один канал не настроен (локальная разработка) — заявка остаётся только в логе.
    console.warn("[contact] каналы доставки не настроены, заявка:", JSON.stringify(lead));
    return process.env.NODE_ENV !== "production";
  }
  return delivered;
}
