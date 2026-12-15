import type { Metadata } from "next";

import { Container } from "@/components/layout/Container";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { PageHero } from "@/components/sections/PageHero";
import { NewsCard } from "@/components/ui/NewsCard";
import { listNews } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Новости",
  description: "Новости технопарка: события, свободные помещения и объявления для арендаторов.",
};

export default function NewsPage() {
  const items = listNews({ onlyPublished: true });
  const [featured, ...rest] = items;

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
          {featured ? (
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
          ) : (
            <p className="rounded-lg border border-dashed border-line-strong p-12 text-center text-steel">
              Новостей пока нет — загляните чуть позже.
            </p>
          )}
        </Container>
      </section>
    </>
  );
}
