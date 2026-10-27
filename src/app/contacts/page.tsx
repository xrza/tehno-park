import type { Metadata } from "next";

import { Contact } from "@/components/sections/Contact";
import { PageHero } from "@/components/sections/PageHero";
import { site, topics } from "@/data/site";

export const metadata: Metadata = {
  title: "Контакты",
  description: "Телефоны, адрес, соцсети и форма заявки на аренду помещений в технопарке.",
};

export default async function ContactsPage({ searchParams }: PageProps<"/contacts">) {
  const { topic } = await searchParams;
  const defaultTopic = topics.some((item) => item.value === topic) ? (topic as string) : undefined;

  return (
    <>
      <PageHero
        eyebrow="Контакты"
        title={
          <>
            Приезжайте <mark>посмотреть</mark> вживую
          </>
        }
        description={
          <>
            {site.address}.
            <br />
            Покажем свободные помещения в удобное для вас время.
          </>
        }
        crumbs={[{ label: "Контакты" }]}
      />
      <Contact defaultTopic={defaultTopic} showMap />
    </>
  );
}
