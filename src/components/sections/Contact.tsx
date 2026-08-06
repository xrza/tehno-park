import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { SectionHeader } from "./SectionHeader";

const contacts = [
  { label: "Адрес", value: "Саратов, территория технопарка" },
  { label: "Телефон", value: "+7 (8452) 00-00-00" },
  { label: "Email", value: "info@uk-technopark.ru" },
  { label: "Режим работы", value: "Пн-Пт 09:00-18:00, доступ резидентов 24/7" },
];

const fieldClass =
  "h-12 rounded-md border border-warm-white/12 bg-white/8 px-4 font-normal text-white outline-none transition-colors placeholder:text-white/42 focus:border-brand-red";

export function Contact() {
  return (
    <section id="contact" className="bg-warm-white py-24">
      <Container className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr]">
        <div>
          <SectionHeader
            eyebrow="Контакты"
            title="Расскажите о задаче размещения"
            description="Команда УК ТЕХНОПАРК уточнит требования к площадке, инженерным мощностям и срокам запуска."
          />
          <div className="mt-10 grid gap-px overflow-hidden rounded-lg border border-border-soft bg-border-soft">
            {contacts.map((item) => (
              <div key={item.label} className="grid gap-2 bg-white p-5 sm:grid-cols-[150px_1fr]">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-text">{item.label}</p>
                <p className="text-sm font-semibold leading-6 text-graphite">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        <form className="grid gap-5 rounded-lg border border-deep-black bg-deep-black p-6 text-white shadow-[0_24px_70px_rgba(23,25,28,0.16)] sm:p-8">
          <div className="grid gap-5 md:grid-cols-2">
            <label className="grid gap-2 text-sm font-semibold">
              Имя
              <input className={fieldClass} name="name" placeholder="Ваше имя" />
            </label>
            <label className="grid gap-2 text-sm font-semibold">
              Телефон или email
              <input className={fieldClass} name="contact" placeholder="+7 или name@company.ru" />
            </label>
          </div>
          <label className="grid gap-2 text-sm font-semibold">
            Компания
            <input className={fieldClass} name="company" placeholder="Название компании" />
          </label>
          <label className="grid gap-2 text-sm font-semibold">
            Сообщение
            <textarea
              className="min-h-36 resize-y rounded-md border border-warm-white/12 bg-white/8 px-4 py-3 font-normal text-white outline-none transition-colors placeholder:text-white/42 focus:border-brand-red"
              name="message"
              placeholder="Площадь, мощности, сроки, особенности производства"
            />
          </label>
          <Button type="submit">Отправить заявку</Button>
        </form>
      </Container>
    </section>
  );
}
