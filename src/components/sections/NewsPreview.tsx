import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Container } from "@/components/layout/Container";
import { FadeUp, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { NewsCard } from "@/components/ui/NewsCard";
import { listNews } from "@/lib/repository";
import { SectionHeader } from "./SectionHeader";

export function NewsPreview() {
  const items = listNews({ onlyPublished: true }).slice(0, 3);
  if (items.length === 0) return null;

  return (
    <section className="border-t bg-graphite py-24 md:py-32">
      <Container>
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeader
            index="05"
            eyebrow="Новости"
            title={
              <>
                Жизнь <mark>технопарка</mark>
              </>
            }
            description="События, свободные помещения и новости для арендаторов."
          />
          <FadeUp delay={0.1}>
            <Link
              href="/news"
              className="group inline-flex items-center gap-2 border-b border-brand pb-1 text-[0.9375rem] font-medium"
            >
              Все новости
              <ArrowUpRight className="size-4 text-brand transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </FadeUp>
        </div>

        <Stagger className="mt-14 grid gap-4 md:mt-20 md:grid-cols-3">
          {items.map((item) => (
            <StaggerItem key={item.slug} as="article">
              <NewsCard item={item} />
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
    </section>
  );
}
