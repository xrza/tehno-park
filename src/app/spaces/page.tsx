import type { Metadata } from "next";

import { Contact } from "@/components/sections/Contact";
import { PageHero } from "@/components/sections/PageHero";
import { SpacesCatalog } from "@/components/sections/SpacesCatalog";
import { listSpaces } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Помещения",
  description: "Аренда офисов, складов и производственных помещений в технопарке: площади, этажи, условия.",
};

export default async function SpacesPage({ searchParams }: PageProps<"/spaces">) {
  const { type, floor } = await searchParams;
  const spaces = listSpaces();

  return (
    <>
      <PageHero
        eyebrow="Каталог помещений"
        title={
          <>
            Офисы, склады и <mark>производство</mark>
          </>
        }
        description="Выберите тип помещения и этаж. Если подходящего варианта нет — оставьте заявку, подберём площадь под ваши требования."
        image="/images/warehouse/sklad-6.jpg"
        crumbs={[{ label: "Помещения" }]}
      />
      <SpacesCatalog
        spaces={spaces}
        initialType={typeof type === "string" ? type : undefined}
        initialFloor={typeof floor === "string" ? floor : undefined}
      />
      <Contact />
    </>
  );
}
