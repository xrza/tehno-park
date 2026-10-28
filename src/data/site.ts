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

/** Реквизиты оператора персональных данных — для документов и подвала. */
export const legal = {
  operator: "ООО «Управляющая компания „Технопарк промышленного развития“»",
  inn: "6452157777",
  ogrn: "1266400003451",
  address: "г. Саратов, ул. Осипова, д. 1, корп. 2",
  email: "saratovtehnopark@gmail.com",
  // Когда появится домен — заменить на него, например «tehnopark-saratov.ru»
  domain: "УК Технопарк",
  updated: "27 октября 2026 г.",
};

export type SocialKey = "telegram" | "vk" | "max";

export const socials: { key: SocialKey; label: string; handle: string; href: string }[] = [
  { key: "telegram", label: "Telegram", handle: "@tehnoparksaratov", href: "https://t.me/tehnoparksaratov" },
  { key: "vk", label: "ВКонтакте", handle: "vk.ru/club242282743", href: "https://vk.ru/club242282743" },
  { key: "max", label: "MAX", handle: "Канал в MAX", href: "https://max.ru/join/QedhznA6ssYQT6aOH-puIGT-7i3pNgF8n6u_ax8XiZ8" },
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
