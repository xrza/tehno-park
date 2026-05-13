import { Container } from "@/components/layout/Container";
import { partners } from "@/data/home";
import { SectionHeader } from "./SectionHeader";

export function Partners() {
  return (
    <section className="bg-surface py-20">
      <Container>
        <SectionHeader eyebrow="Партнеры" title="Институциональная и деловая поддержка" />
        <div className="mt-10 grid gap-px overflow-hidden border border-border-soft bg-border-soft sm:grid-cols-2 lg:grid-cols-4">
          {partners.map((partner) => (
            <div key={partner} className="flex min-h-32 items-center bg-surface p-6 text-base font-semibold text-graphite">
              {partner}
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
