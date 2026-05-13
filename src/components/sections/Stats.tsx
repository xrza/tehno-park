import { Container } from "@/components/layout/Container";
import { stats } from "@/data/home";

export function Stats() {
  return (
    <section className="border-y border-border-soft bg-surface py-12">
      <Container className="grid gap-px overflow-hidden border border-border-soft bg-border-soft sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((item) => (
          <div key={item.label} className="bg-surface p-7">
            <p className="text-4xl font-semibold text-graphite">{item.value}</p>
            <p className="mt-3 text-sm leading-6 text-muted-text">{item.label}</p>
          </div>
        ))}
      </Container>
    </section>
  );
}
