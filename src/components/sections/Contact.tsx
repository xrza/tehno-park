import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { SectionHeader } from "./SectionHeader";

export function Contact() {
  return (
    <section id="contact" className="bg-warm-white py-24">
      <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <SectionHeader
          eyebrow="Контакты"
          title="Расскажите о задаче размещения"
          description="Команда УК ТЕХНОПАРК уточнит требования к площадке, инженерным мощностям и срокам запуска."
        />
        <form className="grid gap-5 border border-border-soft bg-surface p-6 sm:p-8">
          <div className="grid gap-5 md:grid-cols-2">
            <label className="grid gap-2 text-sm font-semibold text-graphite">
              Имя
              <input className="h-12 border border-border-soft bg-warm-white px-4 font-normal outline-none focus:border-brand-red" name="name" placeholder="Ваше имя" />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-graphite">
              Телефон
              <input className="h-12 border border-border-soft bg-warm-white px-4 font-normal outline-none focus:border-brand-red" name="phone" placeholder="+7" />
            </label>
          </div>
          <label className="grid gap-2 text-sm font-semibold text-graphite">
            Компания
            <input className="h-12 border border-border-soft bg-warm-white px-4 font-normal outline-none focus:border-brand-red" name="company" placeholder="Название компании" />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-graphite">
            Задача
            <textarea className="min-h-32 resize-y border border-border-soft bg-warm-white px-4 py-3 font-normal outline-none focus:border-brand-red" name="message" placeholder="Площадь, мощности, сроки, особенности производства" />
          </label>
          <Button type="submit">Отправить заявку</Button>
        </form>
      </Container>
    </section>
  );
}
