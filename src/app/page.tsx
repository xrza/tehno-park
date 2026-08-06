import { CongressHallPreview } from "@/components/sections/CongressHallPreview";
import { Contact } from "@/components/sections/Contact";
import { EventsPreview } from "@/components/sections/EventsPreview";
import { FinalCta } from "@/components/sections/FinalCta";
import { Hero } from "@/components/sections/Hero";
import { Infrastructure } from "@/components/sections/Infrastructure";
import { Partners } from "@/components/sections/Partners";
import { ResidentsPreview } from "@/components/sections/ResidentsPreview";
import { SpacesPreview } from "@/components/sections/SpacesPreview";
import { Stats } from "@/components/sections/Stats";
import { WorkProcess } from "@/components/sections/WorkProcess";

export default function Home() {
  return (
    <>
      <Hero />
      <Stats />
      <Partners />
      <Infrastructure />
      <SpacesPreview />
      <WorkProcess />
      <ResidentsPreview />
      <CongressHallPreview />
      <EventsPreview />
      <FinalCta />
      <Contact />
    </>
  );
}
