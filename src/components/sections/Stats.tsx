import { Container } from "@/components/layout/Container";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { stats } from "@/data/site";

export function Stats() {
  return (
    <section className="border-y bg-graphite">
      <Container>
        <Stagger className="grid grid-cols-2 gap-px bg-line lg:grid-cols-4">
          {stats.map((stat, index) => (
            <StaggerItem
              key={stat.label}
              className="bg-graphite px-4 py-10 md:px-8 md:py-14"
            >
              <p className="type-eyebrow text-steel">
                <span className="text-brand">/</span> 0{index + 1}
              </p>
              <p className="mt-6 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="text-[clamp(2rem,5vw,4rem)] leading-none font-semibold tracking-tighter whitespace-nowrap">
                  {stat.value}
                </span>
                {stat.unit ? <span className="font-mono text-sm text-steel">{stat.unit}</span> : null}
              </p>
              <p className="mt-4 max-w-[26ch] text-sm leading-relaxed break-words hyphens-auto text-steel">{stat.label}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
    </section>
  );
}
