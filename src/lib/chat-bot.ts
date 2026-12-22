import "server-only";

import { site } from "@/data/site";
import { formatArea } from "@/data/spaces";
import { listSpaces } from "@/lib/repository";

export function generateBotReply(text: string): { reply: string; suggestHuman?: boolean } {
  const q = text.toLowerCase().trim();
  const spaces = listSpaces();

  if (/(менеджер|оператор|консультант|человек|живой|позвон|связать|соедин)/.test(q)) {
    return {
      reply:
        "Конечно! Оставьте имя и телефон ниже — я сразу передам диалог онлайн-консультанту, и менеджер подключится прямо в этом чате или перезвонит вам.",
      suggestHuman: true,
    };
  }

  if (/(офис|кабинет|open\s?space|опен\s?спейс)/.test(q)) {
    const offices = spaces.filter((s) => s.type === "office");
    const lines = offices.map(
      (o) => `• ${o.title} — ${formatArea(o.area)}, ${o.floor} этаж (${o.available ? "свободно" : "занято"}, ставка: ${o.price})`,
    );
    return {
      reply: [
        "По офисам на 3 этаже сейчас:",
        ...lines,
        "",
        "Подробнее можно посмотреть в разделе «Помещения» или позвать менеджера для показа.",
      ].join("\n"),
    };
  }

  if (/(склад|ангар|производств|цех|ворот|хранен)/.test(q)) {
    const warehouses = spaces.filter((s) => s.type === "warehouse");
    const lines = warehouses.map(
      (w) => `• ${w.title} — ${formatArea(w.area)}, ${w.floor} этаж, потолки ${w.ceiling} (${w.available ? "свободно" : "занято"})`,
    );
    return {
      reply: [
        "Складские и производственные площади:",
        ...lines,
        "",
        "Большой склад можно арендовать частями от 300 м². Хотите уточнить условия или договориться о просмотре?",
      ].join("\n"),
      suggestHuman: false,
    };
  }

  if (/(конференц|зал|переговорн|мероприят|форум|тренинг|семинар)/.test(q)) {
    const hall = spaces.find((s) => s.slug === "konferents-zal");
    const room = spaces.find((s) => s.slug === "peregovornaya");
    return {
      reply: [
        "На 4 этаже доступны площадки с почасовой арендой:",
        `• Конференц-зал — ${hall ? formatArea(hall.area) : "206 м²"}, до 100 мест (${hall?.price ?? "по запросу"}).`,
        `• Переговорная — ${room ? formatArea(room.area) : "29 м²"} (${room?.price ?? "по запросу"}).`,
        "Арендаторам технопарка — скидка 20%. Свободные даты и часы видны в онлайн-календаре в разделе «Конференц-зал».",
      ].join("\n"),
    };
  }

  if (/(номер|гостиниц|проживан|командиров|стандарт|отел|ноч)/.test(q)) {
    const rooms = spaces.filter((s) => s.type === "hotel");
    const lines = rooms.map((r) => `• ${r.title} — ${formatArea(r.area)}, ${r.totalUnits} шт. (${r.price})`);
    return {
      reply: [
        "На 4 этаже есть уютные номера для гостей и командированных:",
        ...lines,
        "",
        "Свободные даты можно выбрать прямо в календаре на странице номера в разделе «Помещения».",
      ].join("\n"),
    };
  }

  if (/(цен|стоим|тариф|ставк|прайс|сколько|почем|почём|аренд)/.test(q)) {
    const priced = spaces.filter((s) => s.price && !s.price.toLowerCase().includes("запрос"));
    if (priced.length > 0) {
      return {
        reply: [
          "Актуальные ориентиры по ставкам:",
          ...priced.slice(0, 6).map((s) => `• ${s.title}: ${s.price}`),
          "",
          "Для точного расчёта под вашу площадь и срок подключите менеджера — подготовим индивидуальное предложение.",
        ].join("\n"),
        suggestHuman: true,
      };
    }
    return {
      reply:
        "Ставки зависят от площади, срока договора и формата помещения — сейчас они рассчитываются индивидуально по запросу. Подключите менеджера, и мы быстро пришлём расчёт.",
      suggestHuman: true,
    };
  }

  if (/(адрес|где|телефон|контакт|график|режим|парков|интернет|услуг|почт|добрат)/.test(q)) {
    return {
      reply: [
        `Адрес: ${site.address}`,
        `Телефон: ${site.phone}`,
        `E-mail: ${site.email}`,
        `Офис работает: ${site.hours.map((h) => `${h.days} ${h.time}`).join(", ")}. Доступ арендаторов — 24/7.`,
        "В здании: круглосуточное видеонаблюдение, парковка на 120 мест, оптика до 1 Гбит/с, кухня и обеденный зал.",
      ].join("\n"),
    };
  }

  if (/(привет|здравств|добрый|хай|hello|hi)/.test(q)) {
    return {
      reply:
        "Здравствуйте! Подскажу по офисам, складам, ангару, конференц-залу, номерам и контактам. Выберите тему кнопкой ниже или напишите вопрос.",
    };
  }

  return {
    reply:
      "Я могу быстро подсказать по свободным офисам, складам и ангару, конференц-залу, номерам для гостей и контактам. Если вопрос нестандартный — нажмите «Позвать менеджера», и подключится онлайн-консультант.",
    suggestHuman: true,
  };
}
