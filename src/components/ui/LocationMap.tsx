import { site } from "@/data/site";
import { cn } from "@/lib/utils";

/** Яндекс.Карта с меткой здания, перекрашенная под тёмную тему сайта. */
export function LocationMap({ className }: { className?: string }) {
  const { lat, lon } = site.coords;

  return (
    <div className={cn("overflow-hidden rounded-lg border", className)}>
      <iframe
        title="Технопарк на карте"
        src={`https://yandex.ru/map-widget/v1/?ll=${lon}%2C${lat}&z=17&pt=${lon}%2C${lat}%2Cpm2rdl`}
        className="block h-[420px] w-full invert-[0.9] hue-rotate-180"
        loading="lazy"
      />
    </div>
  );
}
