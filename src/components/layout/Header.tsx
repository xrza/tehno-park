import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";

const navItems = [
  { label: "Инфраструктура", href: "#infrastructure" },
  { label: "Помещения", href: "#spaces" },
  { label: "Резиденты", href: "#residents" },
  { label: "События", href: "#events" },
  { label: "Контакты", href: "#contact" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-border-soft bg-warm-white/95 backdrop-blur">
      <Container className="flex min-h-20 items-center justify-between gap-6">
        <a href="#" className="flex items-center gap-3" aria-label="УК ТЕХНОПАРК">
          <span className="h-9 w-1 bg-brand-red" aria-hidden="true" />
          <span className="text-sm font-bold uppercase leading-tight tracking-[0.18em] text-graphite">
            УК ТЕХНОПАРК
          </span>
        </a>

        <nav className="hidden items-center gap-7 text-sm font-medium text-muted-text lg:flex">
          {navItems.map((item) => (
            <a key={item.href} className="transition-colors hover:text-brand-red" href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <Button className="hidden sm:inline-flex" href="#contact">
          Связаться
        </Button>
      </Container>
    </header>
  );
}
