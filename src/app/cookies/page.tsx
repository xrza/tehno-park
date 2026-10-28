import type { Metadata } from "next";
import Link from "next/link";

import { LegalPage } from "@/components/sections/LegalPage";
import { legal } from "@/data/site";

export const metadata: Metadata = {
  title: "Политика использования cookie",
  description: "Какие файлы cookie использует сайт УК Технопарк и как ими управлять.",
};

export default function CookiesPage() {
  return (
    <LegalPage title="Политика использования файлов cookie" crumb="Политика cookie">
      <p>
        Сайт {legal.domain} использует файлы cookie — небольшие текстовые файлы, которые браузер сохраняет на вашем
        устройстве. Они помогают сайту работать корректно и становиться удобнее.
      </p>

      <h2>Какие cookie мы используем</h2>
      <ul>
        <li>
          <b>Технические</b> — необходимы для работы сайта: например, запоминают, что вы закрыли уведомление о cookie.
        </li>
        <li>
          <b>Cookie сторонних сервисов</b> — устанавливает встроенная Яндекс.Карта на страницах с контактами. Их
          обрабатывает ООО «Яндекс» в соответствии со своей политикой конфиденциальности.
        </li>
      </ul>

      <h2>Как управлять cookie</h2>
      <p>
        Вы можете запретить или удалить cookie в настройках браузера. Учтите, что без технических cookie некоторые функции
        сайта могут работать некорректно.
      </p>

      <h2>Персональные данные</h2>
      <p>
        Обработка персональных данных описана в{" "}
        <Link href="/privacy" className="underline underline-offset-2 hover:text-brand">
          политике обработки персональных данных
        </Link>
        . Вопросы можно направить на {legal.email}.
      </p>
    </LegalPage>
  );
}
