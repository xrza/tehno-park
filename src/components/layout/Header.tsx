import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import Link from "next/link";

const navItems = [
  { label: "О нас", href: "#about" },
  { label: "Инфраструктура", href: "#infrastructure" },
  { label: "Помещения", href: "#spaces" },
  { label: "Резиденты", href: "#residents" },
  { label: "События", href: "#events" },
  { label: "Контакты", href: "#contact" },
];

function Logo() {
  return (
    <a
      href="#"
      className="relative z-10 flex h-18 w-[200px] shrink-0 cursor-pointer items-center"
      aria-label="УК ТЕХНОПАРК"
    >
      <Image
        src="/logo.svg"
        alt="УК ТЕХНОПАРК"
        width={200}
        height={100}
        priority
        className="pointer-events-none absolute left-0 top-1/2 h-25 w-auto -translate-y-[70%] object-contain"
      />
    </a>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-50 bg-warm-white/85 py-3 backdrop-blur-xl">
      <Container>
        <div className="flex min-h-10 items-center justify-between gap-5 rounded-lg border border-border-soft bg-white px-4 shadow-[0_18px_45px_rgba(23,25,28,0.05)] sm:px-5">
          <Logo />

          <nav className="hidden items-center gap-6 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-text lg:flex">
            {navItems.map((item) => (
              <a key={item.href} className="transition-colors hover:text-brand-red" href={item.href}>
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden sm:block">
            <Button href="#contact" className="min-h-10 px-5 text-xs">
              Связаться
            </Button>
          </div>

          <details className="group relative lg:hidden">
            <summary className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-md border border-border-soft text-graphite transition-colors hover:border-brand-red hover:text-brand-red">
              <span className="sr-only">Открыть меню</span>
              <span className="h-0.5 w-5 bg-current shadow-[0_-6px_0_current,0_6px_0_current]" />
            </summary>
            <div className="absolute right-0 top-12 w-[min(78vw,320px)] rounded-lg border border-border-soft bg-white p-3 shadow-[0_24px_70px_rgba(23,25,28,0.16)]">
              <nav className="grid gap-1">
                {navItems.map((item) => (
                  <a key={item.href} className="rounded-md px-3 py-3 text-sm font-semibold text-graphite hover:bg-warm-white" href={item.href}>
                    {item.label}
                  </a>
                ))}
              </nav>
              <Button href="#contact" className="mt-3 w-full">
                Связаться
              </Button>
            </div>
          </details>
        </div>
      </Container>
    </header>
  );
}
