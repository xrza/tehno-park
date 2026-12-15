import Image from "next/image";

import { cn } from "@/lib/utils";

type PhotoProps = {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** Затемнение снизу — для текста поверх фото. */
  shade?: boolean;
  zoomOnHover?: boolean;
};

/**
 * Фото-блок. Сейчас в public/images лежат тематические стоковые фото —
 * для замены достаточно положить реальный снимок с тем же именем файла.
 */
export function Photo({ src, alt, className, sizes = "100vw", priority, shade, zoomOnHover }: PhotoProps) {
  return (
    <div className={cn("relative overflow-hidden bg-graphite", className)}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        quality={90}
        unoptimized={src.startsWith("/api/uploads/")}
        className={cn(
          "object-cover",
          zoomOnHover && "transition-transform duration-700 ease-soft group-hover:scale-[1.04]",
        )}
      />
      {shade ? (
        <div className="absolute inset-0 bg-linear-to-t from-graphite-deep via-graphite-deep/30 to-transparent" />
      ) : null}
    </div>
  );
}
