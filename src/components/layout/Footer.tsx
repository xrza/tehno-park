import { Container } from "@/components/layout/Container";

const links = [
  { label: "О нас", href: "#about" },
  { label: "Инфраструктура", href: "#infrastructure" },
  { label: "Помещения", href: "#spaces" },
  { label: "Резиденты", href: "#residents" },
  { label: "События", href: "#events" },
  { label: "Контакты", href: "#contact" },
];

export function Footer() {
  return (
    <footer className="bg-deep-black py-14 text-warm-white">
      <Container>
        <div className="grid gap-10 border-b border-warm-white/12 pb-10 lg:grid-cols-[1.2fr_0.8fr_0.8fr]">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em]">УК ТЕХНОПАРК</p>
            <p className="mt-5 max-w-xl text-sm leading-6 text-warm-white/65">
              Промышленная B2B-площадка в Саратове: производственные помещения, офисы, складская логистика, конгресс-холл и деловая среда для роста.
            </p>
          </div>
          <nav className="grid gap-3 text-sm text-warm-white/70 sm:grid-cols-2 lg:grid-cols-1">
            {links.map((link) => (
              <a key={link.href} className="transition-colors hover:text-white" href={link.href}>
                {link.label}
              </a>
            ))}
          </nav>
          <div className="text-sm leading-7 text-warm-white/70">
            <p>Саратов, территория технопарка</p>
            <a className="block transition-colors hover:text-white" href="tel:+78452000000">
              +7 (8452) 00-00-00
            </a>
            <a className="block transition-colors hover:text-white" href="mailto:info@uk-technopark.ru">
              info@uk-technopark.ru
            </a>
          </div>
        </div>
        <div className="flex flex-col justify-between gap-3 pt-7 text-xs uppercase tracking-[0.12em] text-warm-white/45 sm:flex-row">
          <p>© 2026 УК ТЕХНОПАРК</p>
          <p>Промышленная среда для B2B-компаний</p>
        </div>
      </Container>
    </footer>
  );
}
