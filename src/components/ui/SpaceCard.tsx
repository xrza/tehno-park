import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Photo } from "@/components/ui/Photo";
import { formatArea, spaceTypes, type Space } from "@/data/spaces";
import { cn } from "@/lib/utils";

export function SpaceCard({ space }: { space: Space }) {
  return (
    <Link
      href={`/spaces/${space.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-lg border bg-graphite transition-colors duration-300 hover:border-brand/60"
    >
      <div className="relative">
        <Photo
          src={space.images[0]}
          alt={space.title}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          zoomOnHover
          className="aspect-4/3"
        />
        <span className="type-eyebrow absolute top-4 left-4 rounded-sm bg-graphite-deep/85 px-2.5 py-1.5 backdrop-blur">
          {spaceTypes[space.type].label}
        </span>
        <span
          className={cn(
            "type-eyebrow absolute top-4 right-4 rounded-sm px-2.5 py-1.5",
            space.available ? "bg-brand text-white" : "bg-graphite-deep/85 text-steel",
          )}
        >
          {space.available ? "Свободно" : "Занято"}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5 md:p-6">
        <h3 className="type-h3 flex items-start justify-between gap-4">
          {space.title}
          <ArrowUpRight className="mt-1 size-5 shrink-0 text-steel transition-[transform,color] duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand" />
        </h3>
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-steel">{space.description}</p>
        <p className="mt-4 font-mono text-sm text-brand">{space.price}</p>
        <dl className="mt-auto grid grid-cols-3 gap-4 border-t pt-5 font-mono text-sm">
          <div>
            <dt className="text-xs text-steel">Площадь</dt>
            <dd className="mt-1">{formatArea(space.area)}</dd>
          </div>
          <div>
            <dt className="text-xs text-steel">Этаж</dt>
            <dd className="mt-1">{space.floor}</dd>
          </div>
          <div>
            <dt className="text-xs text-steel">Потолки</dt>
            <dd className="mt-1">{space.ceiling}</dd>
          </div>
        </dl>
      </div>
    </Link>
  );
}
