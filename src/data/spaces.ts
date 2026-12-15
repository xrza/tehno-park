/* Помещения и этажи. Данные от собственника; ставки пока «по запросу». */

export type SpaceType = "office" | "warehouse" | "meeting" | "hotel";

type SpaceTypeInfo = {
  label: string;
  plural: string;
  description: string;
  image: string;
  /** Подписи на карточке раздела на главной. */
  areaNote: string;
  freeNote: string;
};

export const spaceTypes: Record<SpaceType, SpaceTypeInfo> = {
  office: {
    label: "Офис",
    plural: "Офисы",
    description: "Кабинеты 15–35 м² и open space 249 м² с чистовой отделкой, окнами и стеклянными перегородками.",
    image: "/images/offices/large-1.jpg",
    areaNote: "от 15 м²",
    freeNote: "свободно 2 офиса и open space",
  },
  warehouse: {
    label: "Склад / производство",
    plural: "Склады и производство",
    description: "Универсальные площади на первом этаже под склад, производство или их сочетание: ворота, наливной пол, надстройка.",
    image: "/images/warehouse/sklad-1.jpg",
    areaNote: "от 300 м²",
    freeNote: "свободно 4 566 м²",
  },
  meeting: {
    label: "Общая зона",
    plural: "Конференц-зал и общие зоны",
    description: "Конференц-зал на 100 мест, переговорная, кухня и обеденный зал на 4 этаже — для мероприятий, встреч и обедов.",
    image: "/images/floor4/conference-1.jpg",
    areaNote: "18–206 м²",
    freeNote: "почасовая аренда",
  },
  hotel: {
    label: "Номер",
    plural: "Номера для гостей",
    description: "Уютные номера на 4 этаже для сотрудников и партнёров из других городов — с ТВ, мини-холодильником и всем для отдыха.",
    image: "/images/rooms/standard-plus-1.jpg",
    areaNote: "12–20 м²",
    freeNote: "6 номеров",
  },
};

export type Space = {
  slug: string;
  title: string;
  type: SpaceType;
  floor: number;
  area: number;
  ceiling: string;
  price: string;
  available: boolean;
  description: string;
  features: string[];
  images: string[];
  /** Части помещения с разными параметрами (например, зал и надстройка). */
  parts?: SpacePart[];
};

export type SpacePart = {
  title: string;
  area: number;
  ceiling: string;
  note?: string;
  description: string;
  images: string[];
};

export const spaces: Space[] = [
  {
    slug: "bolshoy-sklad",
    title: "Большой склад",
    type: "warehouse",
    floor: 1,
    area: 2746,
    ceiling: "4–11 м",
    price: "по запросу",
    available: true,
    description:
      "Производственно-складское помещение на первом этаже: основной зал с потолками 11 м, надстройка и ворота для заезда транспорта. Подходит под склад, производство или их сочетание.",
    features: ["Сдаётся частями от 300 м²", "Секционные ворота", "Надстройка 660 м²", "Наливной пол"],
    parts: [
      {
        title: "Основной зал",
        area: 2086,
        ceiling: "11 м",
        note: "Свободно 1 286 м², занято 800 м²",
        description: "Открытое пространство с колоннами и воротами для заезда транспорта — под склад, производство или их сочетание.",
        images: ["/images/warehouse/sklad-1.jpg", "/images/warehouse/sklad-4.jpg"],
      },
      {
        title: "Надстройка",
        area: 660,
        ceiling: "4 м",
        note: "Свободно 660 м²",
        description: "Отдельный уровень над основным залом: под лёгкое производство, хранение или комплектацию.",
        images: ["/images/warehouse/sklad-3.jpg", "/images/warehouse/sklad-2.jpg"],
      },
    ],
    images: [
      "/images/warehouse/sklad-1.jpg",
      "/images/warehouse/sklad-2.jpg",
      "/images/warehouse/sklad-3.jpg",
      "/images/warehouse/sklad-4.jpg",
      "/images/warehouse/sklad-5.jpg",
      "/images/warehouse/sklad-6.jpg",
    ],
  },
  {
    slug: "universalnyy-sklad",
    title: "Универсальный склад",
    type: "warehouse",
    floor: 1,
    area: 349,
    ceiling: "7 м",
    price: "по запросу",
    available: true,
    description:
      "Светлое помещение с колоннами и окнами: подойдёт под склад, лёгкое производство, мастерскую или шоурум.",
    features: ["Свободно 349 м²", "Наливной пол", "Окна", "Отдельный вход", "Отопление"],
    images: ["/images/warehouse/universal-1.jpg", "/images/warehouse/universal-2.jpg"],
  },
  {
    slug: "bolshoy-angar",
    title: "Большой ангар",
    type: "warehouse",
    floor: 3,
    area: 2271,
    ceiling: "11 м",
    price: "по запросу",
    available: true,
    description:
      "Высокий светлый ангар с металлическими фермами, утеплённой кровлей и рядом окон: под склад, производство или логистический комплекс.",
    features: ["Свободно 2 271 м²", "Утеплённая кровля", "Наливной пол", "Окна по периметру", "Свободная планировка"],
    images: [
      "/images/warehouse/angar-1.jpg",
      "/images/warehouse/angar-2.jpg",
      "/images/warehouse/angar-3.jpg",
      "/images/warehouse/angar-4.jpg",
    ],
  },
  {
    slug: "konferents-zal",
    title: "Конференц-зал",
    type: "meeting",
    floor: 4,
    area: 206,
    ceiling: "2,7 м",
    price: "почасово, по запросу",
    available: true,
    description:
      "Светлый трансформируемый зал до 100 мест с мебелью и кондиционированием: для конференций, обучений, презентаций и собраний. Аудиооборудование и пресс-волл — по запросу.",
    features: ["До 100 мест", "Столы и стулья", "Аудиооборудование — по запросу", "Пресс-волл — по запросу", "Кондиционирование"],
    images: ["/images/floor4/conference-1.jpg", "/images/floor4/conference-2.jpg"],
  },
  {
    slug: "peregovornaya",
    title: "Переговорная",
    type: "meeting",
    floor: 4,
    area: 29,
    ceiling: "2,7 м",
    price: "почасово, по запросу",
    available: true,
    description:
      "Светлая переговорная с окнами на две стороны: стол для встреч, зона ожидания с диванами, кондиционер и холодильник с напитками. Подходит для переговоров, собеседований и небольших совещаний.",
    features: ["Почасовая аренда", "Стол для переговоров", "Зона ожидания", "Кондиционер", "Холодильник с напитками", "Окна на две стороны"],
    images: ["/images/floor4/meeting-room.jpg"],
  },
  {
    slug: "kuhnya-i-obedennyy-zal",
    title: "Кухня и обеденный зал",
    type: "meeting",
    floor: 4,
    area: 136,
    ceiling: "2,7 м",
    price: "по запросу",
    available: true,
    description:
      "Оборудованная кухня и обеденный зал на 30 мест рядом с конференц-залом: для обедов арендаторов, кофе-брейков и фуршетов во время мероприятий.",
    features: ["Посадка до 30 человек", "Холодильник и морозильная камера", "Микроволновка", "Посуда"],
    images: ["/images/floor4/dining.jpg", "/images/floor4/kitchen.jpg"],
    parts: [
      {
        title: "Обеденный зал",
        area: 118,
        ceiling: "2,7 м",
        note: "Посадка до 30 человек",
        description: "Столы и стулья, кондиционирование — для обедов, кофе-брейков и фуршетов.",
        images: ["/images/floor4/dining.jpg"],
      },
      {
        title: "Кухня",
        area: 18,
        ceiling: "2,7 м",
        description: "Всё необходимое: холодильник, морозильная камера, микроволновка и посуда.",
        images: ["/images/floor4/kitchen.jpg"],
      },
    ],
  },
  {
    slug: "nomer-standart",
    title: "Номер «Стандарт»",
    type: "hotel",
    floor: 4,
    area: 12,
    ceiling: "2,7 м",
    price: "посуточно, по запросу",
    available: true,
    description:
      "Компактный номер для командированных сотрудников и гостей из других городов: двуспальная кровать, рабочий стол, телевизор и мини-холодильник с чайником.",
    features: ["5 номеров", "Двуспальная кровать", "Рабочий стол", "Телевизор", "Мини-холодильник и чайник"],
    images: ["/images/rooms/standard-1.jpg", "/images/rooms/standard-2.jpg"],
  },
  {
    slug: "nomer-standart-plus",
    title: "Номер «Стандарт+»",
    type: "hotel",
    floor: 4,
    area: 20,
    ceiling: "2,7 м",
    price: "посуточно, по запросу",
    available: true,
    description:
      "Просторный номер с большой кроватью, зоной отдыха с креслами, гардеробом и кондиционером — для длительного проживания или гостей компании.",
    features: ["1 номер", "Большая двуспальная кровать", "Зона отдыха с креслами", "Гардероб", "Кондиционер", "Телевизор и мини-холодильник"],
    images: ["/images/rooms/standard-plus-1.jpg", "/images/rooms/standard-plus-2.jpg"],
  },
  // Офисы: реальные фото, параметры пока примерные — уточнить у собственника
  {
    slug: "bolshoy-ofis",
    title: "Большой офис",
    type: "office",
    floor: 3,
    area: 35,
    ceiling: "2,7 м",
    price: "по запросу",
    available: true,
    description:
      "Просторный офис с окнами на улицу и стеклянной перегородкой: место для команды, отдельный кабинет руководителя или зона встреч.",
    features: ["Свободно 2 офиса", "Стеклянные перегородки", "Окна с жалюзи", "Мебель", "Кондиционирование"],
    images: ["/images/offices/large-1.jpg", "/images/offices/large-2.jpg", "/images/offices/large-3.jpg"],
  },
  {
    slug: "open-space",
    title: "Open space",
    type: "office",
    floor: 3,
    area: 249,
    ceiling: "2,7 м",
    price: "по запросу",
    available: true,
    description:
      "Большое светлое пространство с чистовой отделкой и окнами: под open space для команды, колл-центр, учебный класс или шоурум. Планировку можно организовать под себя.",
    features: ["Свободно 249 м²", "Чистовая отделка", "Окна с жалюзи", "Отопление", "Свободная планировка"],
    images: ["/images/offices/openspace-1.jpg", "/images/offices/openspace-2.jpg", "/images/offices/openspace-3.jpg"],
  },
  {
    slug: "malyy-ofis",
    title: "Малый офис",
    type: "office",
    floor: 3,
    area: 15,
    ceiling: "2,7 м",
    price: "по запросу",
    available: false,
    description: "Компактный кабинет за стеклянной перегородкой на 2–4 рабочих места — для небольшой команды или представительства.",
    features: ["Стеклянные перегородки", "Мебель", "Отопление", "Розетки у каждого места"],
    images: [
      "/images/offices/small-1.jpg",
      "/images/offices/small-2.jpg",
      "/images/offices/small-3.jpg",
      "/images/offices/small-4.jpg",
    ],
  },
];

export const floors = [
  {
    number: 4,
    title: "Конференц-зал и гостевой этаж",
    description: "Конференц-зал 206 м² на 100 мест, переговорная, кухня с обеденным залом на 30 мест и 6 номеров для гостей из других городов.",
    tags: ["Конференц-зал", "Переговорная", "Кухня и обеденный зал", "Номера для гостей"],
    area: "451 м²",
  },
  {
    number: 3,
    title: "Офисы и ангар",
    description: "Большой ангар 2 271 м² с потолками 11 м под склад или производство, а также 3 больших офиса по 35 м², 4 малых кабинета и open space 249 м².",
    tags: ["Ангар", "Офисы", "Open space"],
    area: "2 685 м²",
  },
  {
    number: 2,
    title: "Производство",
    description: "Этаж полностью занят производственным арендатором — свободных помещений для аренды нет.",
    tags: ["Производство", "Занят"],
    area: "",
    occupied: true,
  },
  {
    number: 1,
    title: "Склады и производство",
    description: "Большой склад 2 746 м² (зал с потолками 11 м и надстройка 660 м²) и универсальный склад 349 м² с потолками 7 м. Секционные ворота, наливной пол.",
    tags: ["Склад", "Производство", "Ворота", "Надстройка"],
    area: "3 095 м²",
  },
];

export function getSpace(slug: string) {
  return spaces.find((space) => space.slug === slug);
}

export function formatArea(area: number) {
  return `${area.toLocaleString("ru-RU")} м²`;
}
