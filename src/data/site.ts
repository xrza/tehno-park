/* Контакты и общие данные сайта. */
export const site = {
  name: "УК Технопарк",
  tagline: "Офисы, склады, производство и конференц-зал в одном здании",
  city: "Саратов",
  address: "г. Саратов, ул. Осипова, 1к2",
  phone: "+7 (917) 307-21-91",
  phoneHref: "tel:+79173072191",
  email: "saratovtehnopark@gmail.com",
  hours: [
    { days: "Пн — Пт", time: "09:00 — 17:00" },
    { days: "Сб — Вс", time: "выходной" },
  ],
  /** Координаты здания для метки на Яндекс.Карте. */
  coords: { lat: 51.56592, lon: 46.03092 },
};

export type SocialKey = "telegram" | "vk" | "max" | "instagram";

export const socials: { key: SocialKey; label: string; handle: string; href: string }[] = [
  { key: "telegram", label: "Telegram", handle: "@technopark", href: "https://t.me/" },
  { key: "vk", label: "ВКонтакте", handle: "vk.com/technopark", href: "https://vk.com/" },
  { key: "max", label: "MAX", handle: "+7 917 307-21-91", href: "https://max.ru/" },
  { key: "instagram", label: "Instagram", handle: "@technopark", href: "https://instagram.com/" },
];

/** Темы заявки в форме обратной связи. */
export const topics = [
  { value: "office", label: "Офис" },
  { value: "warehouse", label: "Склад / производство" },
  { value: "conference", label: "Конференц-зал" },
  { value: "hotel", label: "Номер для гостей" },
  { value: "services", label: "Услуги" },
  { value: "other", label: "Другое" },
] as const;

export const navItems = [
  { label: "Помещения", href: "/spaces" },
  { label: "Услуги", href: "/services" },
  { label: "Конференц-зал", href: "/conference" },
  { label: "Новости", href: "/news" },
  { label: "Контакты", href: "/contacts" },
];

export const stats = [
  {
    value: "4",
    unit: "этажа",
    label: "офисы, склады, производство, конференц-зал, переговорная, номера для гостей и столовая — всё под одной крышей",
  },
  { value: "6 000+", unit: "м²", label: "арендопригодных площадей разного формата" },
  { value: "до 100", unit: "мест", label: "в трансформируемом конференц-зале с аудиооборудованием" },
  { value: "24/7", unit: "", label: "круглосуточное видеонаблюдение и доступ для арендаторов" },
];
