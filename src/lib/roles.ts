export type UserRole = "admin" | "manager" | "editor";

export type AdminSection = "dashboard" | "leads" | "chats" | "calendar" | "spaces" | "news" | "users";

export const ROLE_META: Record<
  UserRole,
  { label: string; description: string; sections: AdminSection[] }
> = {
  admin: {
    label: "Администратор",
    description: "Полный доступ: заявки, чат, календарь, тарифы, новости и сотрудники",
    sections: ["dashboard", "leads", "chats", "calendar", "spaces", "news", "users"],
  },
  manager: {
    label: "Менеджер",
    description: "Заявки с сайта, онлайн-чат, тарифы и статусы помещений, календарь бронирований",
    sections: ["dashboard", "leads", "chats", "calendar", "spaces"],
  },
  editor: {
    label: "Редактор новостей",
    description: "Публикация, редактирование и архивирование новостей",
    sections: ["dashboard", "news"],
  },
};

export function canAccess(role: UserRole, section: AdminSection): boolean {
  return ROLE_META[role].sections.includes(section);
}
