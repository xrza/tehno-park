import { Clock, Mail, MapPin, Phone } from "lucide-react";

import { Container } from "@/components/layout/Container";
import { FadeUp } from "@/components/motion/Reveal";
import { ContactForm } from "@/components/ui/ContactForm";
import { LocationMap } from "@/components/ui/LocationMap";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { site } from "@/data/site";
import { SectionHeader } from "./SectionHeader";

type ContactProps = {
  index?: string;
  defaultTopic?: string;
  defaultMessage?: string;
  /** Показать карту с меткой здания под формой. */
  showMap?: boolean;
};

/** Блок «форма + все контакты». Используется на главной, на странице контактов и в карточках. */
export function Contact({ index, defaultTopic, defaultMessage, showMap = false }: ContactProps) {
  return (
    <section id="form" className="relative isolate overflow-hidden py-24 md:py-32">
      <div className="bg-blueprint absolute inset-0 -z-10" aria-hidden="true" />
      <Container className="grid gap-14 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <SectionHeader
            index={index}
            eyebrow="Связаться"
            title={
              <>
                Подберём помещение <mark>под вашу задачу</mark>
              </>
            }
            description="Оставьте заявку или свяжитесь удобным способом — покажем помещения и рассчитаем условия."
          />
          <ContactDetails className="mt-12" />
        </div>

        <FadeUp delay={0.1} className="lg:col-span-7">
          <div className="rounded-lg border bg-graphite p-6 md:p-10">
            <ContactForm defaultTopic={defaultTopic} defaultMessage={defaultMessage} />
          </div>
        </FadeUp>
        {showMap ? (
          <FadeUp className="lg:col-span-12">
            <LocationMap />
          </FadeUp>
        ) : null}
      </Container>
    </section>
  );
}

export function ContactDetails({ className }: { className?: string }) {
  const rows = [
    {
      icon: Phone,
      label: "Телефон",
      content: (
        <>
          <a href={site.phoneHref} className="block font-mono hover:text-brand">
            {site.phone}
          </a>
        </>
      ),
    },
    {
      icon: Mail,
      label: "E-mail",
      content: (
        <a href={`mailto:${site.email}`} className="break-all hover:text-brand">
          {site.email}
        </a>
      ),
    },
    { icon: MapPin, label: "Адрес", content: site.address },
    {
      icon: Clock,
      label: "Режим работы",
      content: site.hours.map((row) => (
        <span key={row.days} className="block">
          <span className="text-steel">{row.days}:</span> <span className="font-mono">{row.time}</span>
        </span>
      )),
    },
  ];

  return (
    <FadeUp className={className}>
      <ul className="grid gap-px overflow-hidden rounded-lg border bg-line">
        {rows.map(({ icon: Icon, label, content }) => (
          <li key={label} className="flex gap-4 bg-graphite-deep p-5">
            <Icon className="mt-0.5 size-5 shrink-0 text-brand" strokeWidth={1.5} />
            <div>
              <p className="type-eyebrow text-steel">{label}</p>
              <div className="mt-2">{content}</div>
            </div>
          </li>
        ))}
      </ul>
      <p className="type-eyebrow mt-8 text-steel">Мы в соцсетях</p>
      <SocialLinks className="mt-4" />
    </FadeUp>
  );
}
