import { Container } from "@/components/layout/Container";
import { partners } from "@/data/home";

export function Partners() {
  return (
    <section className="border-y border-border-soft bg-white py-8">
      <Container>
        <div className="grid gap-3 md:grid-cols-[auto_1fr] md:items-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-text">Экосистема и партнеры</p>
          <div className="grid gap-px overflow-hidden rounded-md border border-border-soft bg-border-soft sm:grid-cols-2 lg:grid-cols-5">
            {partners.map((partner) => (
              <div key={partner} className="flex min-h-20 items-center justify-center bg-white px-4 text-center">
                <p className="text-sm font-semibold uppercase tracking-[0.08em] text-graphite/70">{partner}</p>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
