import { ConferencePreview } from "@/components/sections/ConferencePreview";
import { Contact } from "@/components/sections/Contact";
import { FloorPlan } from "@/components/sections/FloorPlan";
import { Hero } from "@/components/sections/Hero";
import { NewsPreview } from "@/components/sections/NewsPreview";
import { ServicesPreview } from "@/components/sections/ServicesPreview";
import { SpacesPreview } from "@/components/sections/SpacesPreview";
import { Stats } from "@/components/sections/Stats";

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <>
      <Hero />
      <Stats />
      <FloorPlan />
      <SpacesPreview />
      <ServicesPreview />
      <ConferencePreview />
      <NewsPreview />
      <Contact index="06" showMap />
    </>
  );
}
