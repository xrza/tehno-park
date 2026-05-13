import { Container } from "@/components/layout/Container";

export function Footer() {
  return (
    <footer className="border-t border-graphite/20 bg-graphite py-12 text-warm-white">
      <Container className="grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em]">УК ТЕХНОПАРК</p>
          <p className="mt-4 max-w-xl text-sm leading-6 text-warm-white/70">
            Платформа для производственных компаний: инфраструктура, помещения,
            деловая среда и сервисы развития в Саратове.
          </p>
        </div>
        <div className="text-sm text-warm-white/70 md:text-right">
          <p>Саратов, территория технопарка</p>
          <p className="mt-2">© 2026 УК ТЕХНОПАРК</p>
        </div>
      </Container>
    </footer>
  );
}
