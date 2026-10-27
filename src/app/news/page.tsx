import type { Metadata } from "next";

import { Container } from "@/components/layout/Container";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { PageHero } from "@/components/sections/PageHero";
import { NewsCard } from "@/components/ui/NewsCard";
import { news } from "@/data/news";

export const metadata: Metadata = {
  title: "Новости",
  description: "Новости технопарка: события, свободные помещения и объявления для арендаторов.",
};

export default function NewsPage() {
  const [featured, ...rest] = news;

  return (
    <>
      <PageHero
        eyebrow="Новости"
        title={
          <>
            Новости и <mark>события</mark>
          </>
        }
        description="Мероприятия в конференц-зале, свободные площади и объявления для арендаторов."
        crumbs={[{ label: "Новости" }]}
      />

      <section className="py-12 md:py-20">
        <Container>
          <Stagger className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <StaggerItem as="article" className="md:col-span-2 lg:col-span-3">
              <NewsCard item={featured} featured />
            </StaggerItem>
            {rest.map((item) => (
              <StaggerItem key={item.slug} as="article">
                <NewsCard item={item} />
              </StaggerItem>
            ))}
          </Stagger>
        </Container>
      </section>
    </>
  );
}
