import Link from "next/link";

import { Container } from "@/components/layout/Container";
import { Logo } from "@/components/layout/Header";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { legal, navItems, site } from "@/data/site";

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t bg-graphite pt-20 md:pt-24">
      <div className="bg-hazard absolute inset-x-0 top-0 h-1.5 opacity-80" aria-hidden="true" />
      <Container>
        <div className="grid gap-12 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-4">
            <Logo />
            <p className="mt-6 max-w-sm leading-relaxed text-steel">{site.tagline}.</p>
            <SocialLinks className="mt-8" />
          </div>

          <nav className="md:col-span-2 md:col-start-6" aria-label="Навигация в подвале">
            <p className="type-eyebrow text-steel">Разделы</p>
            <ul className="mt-5 grid gap-3">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-foreground/80 transition-colors duration-300 hover:text-brand">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-3">
            <p className="type-eyebrow text-steel">Контакты</p>
            <ul className="mt-5 grid gap-3 text-foreground/80">
              <li>
                <a href={site.phoneHref} className="font-mono transition-colors hover:text-brand">
                  {site.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${site.email}`} className="break-all transition-colors hover:text-brand">
                  {site.email}
                </a>
              </li>
              <li>{site.address}</li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="type-eyebrow text-steel">Режим работы</p>
            <ul className="mt-5 grid gap-3 text-foreground/80">
              {site.hours.map((row) => (
                <li key={row.days}>
                  <span className="block text-sm text-steel">{row.days}</span>
                  <span className="font-mono">{row.time}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-20 flex flex-col justify-between gap-2 border-t py-6 text-sm text-steel sm:flex-row">
          <span>
            © 2026 {legal.operator}
            <br />
            ИНН {legal.inn} · ОГРН {legal.ogrn}
          </span>
          <span className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href="/privacy" className="transition-colors hover:text-brand">
              Политика конфиденциальности
            </Link>
            <Link href="/consent" className="transition-colors hover:text-brand">
              Согласие на обработку данных
            </Link>
            <Link href="/cookies" className="transition-colors hover:text-brand">
              Cookie
            </Link>
            <Link href="/admin" className="transition-colors hover:text-brand">
              Кабинет
            </Link>
          </span>
        </div>
      </Container>

      <p
        aria-hidden="true"
        className="mb-[-0.2em] text-center text-[17vw] leading-[0.8] font-semibold tracking-[-0.05em] text-white/[0.035] uppercase select-none pointer-events-none"
      >
        Технопарк
      </p>
    </footer>
  );
}
